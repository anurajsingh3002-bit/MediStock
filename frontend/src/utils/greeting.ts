function istHour() {
  const hour = Number(new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23'
  }).format(new Date()));
  return Number.isFinite(hour) ? hour : new Date().getHours();
}

export function getGreeting() {
  const hour = istHour();
  if (hour < 12) return { title: 'Good morning', message: 'A fresh start for a well-managed pharmacy.' };
  if (hour < 17) return { title: 'Good afternoon', message: 'Keep your shelves moving and your patients smiling.' };
  if (hour < 21) return { title: 'Good evening', message: 'A calm close starts with a healthy stock view.' };
  return { title: 'Good night', message: 'Wrap up safely, rest well and get ready for a fresh morning.' };
}
