export const LOW_STOCK_LIMIT = 10;

export function daysUntil(date: string) {
  const a = new Date();
  a.setHours(0,0,0,0);
  const b = new Date(date);
  b.setHours(0,0,0,0);
  return Math.ceil((b.getTime() - a.getTime()) / 86400000);
}

export function isExpiringSoon(m: { expiryDate: string }) {
  const days = daysUntil(m.expiryDate);
  return days <= 30;
}

export function dateLabel(date: string) {
  return new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date));
}
