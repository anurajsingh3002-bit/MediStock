export async function fetchNetworkIstNow(): Promise<Date> {
  const response = await fetch('https://worldtimeapi.org/api/timezone/Asia/Kolkata', { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Time request failed (${response.status})`);
  const data = await response.json() as { datetime?: string };
  if (!data.datetime) throw new Error('Network time was not returned.');
  return new Date(data.datetime);
}

export function formatIst(date: Date) {
  const parts = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)?.value ?? '';
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const month = monthNames[Math.max(0, Number(get('month')) - 1)] ?? get('month');
  // Requested header format: Month DD, YYYY,   HH:MM (24-hour IST).
  return `${month} ${get('day')}, ${get('year')}\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0${get('hour')}:${get('minute')}`;
}
