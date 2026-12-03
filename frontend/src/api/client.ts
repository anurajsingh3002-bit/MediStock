import type { Advice, Medicine, Sale, WeeklySummary, UserProfile } from '../types';

const fallbackBase = `${window.location.protocol}//${window.location.hostname}:8080/api`;
const baseUrl = import.meta.env.VITE_API_BASE_URL ?? fallbackBase;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = sessionStorage.getItem('medistock-token');
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
  });

  if (response.status === 401) {
    sessionStorage.removeItem('medistock-user'); sessionStorage.removeItem('medistock-token');
    window.location.href = '/login';
    throw new Error('Session expired. Please sign in again.');
  }
  const body = response.status === 204 ? undefined : await response.json().catch(() => undefined);
  if (!response.ok) throw new Error((body as { message?: string } | undefined)?.message ?? 'Unable to complete the request.');
  return body as T;
}

interface BackendMedicine { id: number; name?: string; medicineName?: string; quantity: number; expiryDate: string; }
interface BackendSale { id: number; medicineId: number; medicineName: string; quantity: number; unitPrice?: number; discount?: number; totalAmount?: number; patientName?: string; patientMobile?: string; invoiceNumber?: string; saleDate: string; }
interface BackendWeeklyReport { weekStart: string; weekEnd: string; top5MedicinesSold: { medicineName: string; quantitySold: number }[]; medicinesExpiringNextMonth: BackendMedicine[]; totalUnitsSold?: number; totalRevenue?: number; }
interface BackendAiResponse { insights: string[]; }
interface WeatherAdviceResponse { suggestions: string[]; }

const mapMedicine = (m: BackendMedicine): Medicine => ({ id: m.id, name: m.name ?? m.medicineName ?? 'Medicine', quantity: m.quantity, expiryDate: m.expiryDate });
const mapSale = (s: BackendSale): Sale => ({
  id: s.id, medicine: { id: s.medicineId, name: s.medicineName, quantity: 0, expiryDate: '' }, quantity: s.quantity,
  unitPrice: Number(s.unitPrice ?? 0), discount: Number(s.discount ?? 0), totalAmount: Number(s.totalAmount ?? 0),
  patientName: s.patientName ?? '', patientMobile: s.patientMobile ?? '', invoiceNumber: s.invoiceNumber ?? `MS-${s.id}`, saleDate: s.saleDate,
});

export const api = {
  medicines: () => request<BackendMedicine[]>('/medicines').then(rows => rows.map(mapMedicine)),
  addMedicine: (medicine: Omit<Medicine, 'id'>) => request<BackendMedicine>('/medicines', { method: 'POST', body: JSON.stringify(medicine) }).then(mapMedicine),
  updateMedicine: (id: number, medicine: Omit<Medicine, 'id'>) => request<BackendMedicine>(`/medicines/${id}`, { method: 'PUT', body: JSON.stringify(medicine) }).then(mapMedicine),
  deleteMedicine: (id: number) => request<void>(`/medicines/${id}`, { method: 'DELETE' }),
  lowStock: () => request<BackendMedicine[]>('/alerts/low-stock').then(rows => rows.map(mapMedicine)),
  expiringSoon: () => request<BackendMedicine[]>('/alerts/expiring-soon').then(rows => rows.map(mapMedicine)),
  recordSale: (payload: { medicineId: number; quantity: number; patientName: string; patientMobile: string; unitPrice: number; discount: number }) => request<BackendSale>('/sales', { method: 'POST', body: JSON.stringify(payload) }).then(mapSale),
  recordBatchSale: (payload: { items: { medicineId: number; quantity: number; patientName: string; patientMobile: string; unitPrice: number; discount: number }[] }) => request<BackendSale[]>('/sales/batch', { method: 'POST', body: JSON.stringify(payload) }).then(rows => rows.map(mapSale)),
  sales: () => request<BackendSale[]>('/sales').then(rows => rows.map(mapSale)),
  weeklySummary: () => request<BackendWeeklyReport>('/reports/weekly').then(report => ({
    weekStart: report.weekStart, weekEnd: report.weekEnd, topSold: report.top5MedicinesSold.map((item, i) => ({ id: i + 1, name: item.medicineName, totalSold: item.quantitySold })),
    expiringNextMonthCount: report.medicinesExpiringNextMonth.length,
    totalUnitsSold: Number(report.totalUnitsSold ?? 0), totalRevenue: Number(report.totalRevenue ?? 0),
  } as WeeklySummary & { totalUnitsSold: number; totalRevenue: number })),
  advisory: async () => {
    const [rows, medicines] = await Promise.all([request<BackendAiResponse>('/ai/insights'), api.medicines()]);
    const grouped = new Map<string, { messages: string[]; severity: Advice['severity'] }>();
    for (const message of rows.insights) {
      const matched = medicines.find(m => message.toLowerCase().includes(m.name.toLowerCase()));
      const medicine = matched?.name ?? 'Inventory';
      const existing = grouped.get(medicine);
      const severity: Advice['severity'] = /low stock|run out|expiry|expire|restock/i.test(message) ? 'warning' : 'info';
      if (existing) { existing.messages.push(message); if (severity === 'warning') existing.severity = 'warning'; }
      else grouped.set(medicine, { messages: [message], severity });
    }
    return { advice: [...grouped.entries()].map(([medicine, value]) => ({ medicine, message: value.messages.join(' '), severity: value.severity })) };
  },
  weatherAdvice: (temperatureC: number, weatherCode: number) => request<WeatherAdviceResponse>(`/ai/weather-advice?temperatureC=${encodeURIComponent(temperatureC)}&weatherCode=${encodeURIComponent(weatherCode)}`).then(r => r.suggestions),
  weatherLabel: (temperatureC: number, weatherCode: number) => request<{ label: string }>(`/ai/weather-label?temperatureC=${encodeURIComponent(temperatureC)}&weatherCode=${encodeURIComponent(weatherCode)}`).then(r => r.label),
  register: (displayName: string, username: string, password: string, confirmPassword: string, avatarData = '') => request<{ username: string; displayName: string }>('/auth/register', { method: 'POST', body: JSON.stringify({ displayName, username, password, confirmPassword, avatarData }) }),
  login: (username: string, password: string) => request<{ username: string; displayName: string; token: string; avatarData?: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  profile: () => request<UserProfile>('/profile'),
  updateProfile: (displayName: string, avatarData: string | null) => request<UserProfile>('/profile', { method: 'PUT', body: JSON.stringify({ displayName, avatarData }) }),
  deleteProfile: () => request<void>('/profile', { method: 'DELETE' }),
};
