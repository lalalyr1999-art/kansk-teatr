// Единая дата юбилея и единый расчёт для всех страниц сайта.
export const ANNIVERSARY = Date.parse('2027-04-05T00:00:00+07:00');

export function anniversaryCountdown(now = Date.now()) {
  const totalSeconds = Math.max(0, Math.floor((ANNIVERSARY - now) / 1000));
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor(totalSeconds % 86400 / 3600),
    minutes: Math.floor(totalSeconds % 3600 / 60)
  };
}
