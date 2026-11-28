import type { DayKey, OpeningHours } from '@/types';

export const DAY_KEYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const DAY_LABELS: Record<DayKey, string> = {
  mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday',
  fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
};

function lagosNow() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = get('weekday').slice(0, 3).toLowerCase() as DayKey;
  const minutes = parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10);
  return { day, minutes };
}

const toMinutes = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

export function fmtTime(s: string) {
  const [h, m] = s.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

export function todayKey(): DayKey { return lagosNow().day; }

/** Note: assumes closing time is on the same day (no after-midnight hours yet). */
export function getOpenStatus(hours: OpeningHours): { open: boolean; label: string } {
  const { day, minutes } = lagosNow();
  const today = hours[day];
  if (today && !today.closed) {
    const o = toMinutes(today.open), c = toMinutes(today.close);
    if (minutes >= o && minutes < c) return { open: true, label: `Open now · until ${fmtTime(today.close)}` };
    if (minutes < o) return { open: false, label: `Closed · opens today at ${fmtTime(today.open)}` };
  }
  const idx = DAY_KEYS.indexOf(day);
  for (let i = 1; i <= 7; i++) {
    const k = DAY_KEYS[(idx + i) % 7];
    const h = hours[k];
    if (h && !h.closed) {
      return { open: false, label: `Closed · opens ${i === 1 ? 'tomorrow' : DAY_LABELS[k]} at ${fmtTime(h.open)}` };
    }
  }
  return { open: false, label: 'Closed' };
}
