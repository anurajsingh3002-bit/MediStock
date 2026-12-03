export interface Medicine {
  id: number;
  name: string;
  quantity: number;
  expiryDate: string;
}

export interface Sale {
  id: number;
  medicine: Medicine;
  quantity: number;
  unitPrice: number;
  discount: number;
  totalAmount: number;
  patientName: string;
  patientMobile: string;
  invoiceNumber: string;
  saleDate: string;
}

export interface WeeklySummary {
  weekStart: string;
  weekEnd: string;
  topSold: { id: number; name: string; totalSold: number }[];
  expiringNextMonthCount: number;
}

export interface Advice { medicine: string; message: string; severity: 'warning' | 'info'; }

export interface UserProfile { username: string; displayName: string; avatarData: string | null; }
