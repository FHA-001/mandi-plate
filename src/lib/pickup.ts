import type { DayKey, OpeningHours } from '@/types';

// Pure functions, used in the browser (to list times) AND on the server (to re-check them).
// Abuja/Lagos time is UTC+1 all year (no daylight saving).
const KEYS: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export type PickupRules = { opening_hours: OpeningHours; prep_time_minutes: number; pickup_slot_minutes: number };
export type SlotGroup = { label: string; slots: { iso: string; label: string }[] };

const pad = (n: number) => String(n).padStart(2, '0');
const toMin = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const fmt12 = (min: number) => { const h = Math.floor(min / 60), m = min % 60; return `${h % 12 || 12}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`; };

function lagosParts(d: Date) {
  const f = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d);
  const g = (t: string) => parseInt(f.find((p) => p.type === t)?.value ?? '0', 10);
  return { y: g('year'), m: g('month'), d: g('day'), h: g('hour'), min: g('minute') };
}
const at = (y: number, m: number, d: number, minutes: number) =>
  new Date(`${y}-${pad(m)}-${pad(d)}T${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:00+01:00`);

/** Pickup times grouped by day, only inside opening hours and never earlier than now + preparation time. */
export function generateSlots(r: PickupRules, now = new Date(), days = 3): SlotGroup[] {
  const p = lagosParts(now);
  const earliest = now.getTime() + r.prep_time_minutes * 60_000;
  const slot = r.pickup_slot_minutes;
  const groups: SlotGroup[] = [];
  for (let off = 0; off < days; off++) {
    const base = new Date(Date.UTC(p.y, p.m - 1, p.d + off));
    const hrs = r.opening_hours[KEYS[base.getUTCDay()]];
    if (!hrs || hrs.closed) continue;
    const open = toMin(hrs.open), close = toMin(hrs.close);
    const slots: SlotGroup['slots'] = [];
    for (let t = open; t <= close - slot; t += slot) {
      const inst = at(base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate(), t);
      if (inst.getTime() >= earliest) slots.push({ iso: inst.toISOString(), label: fmt12(t) });
    }
    if (slots.length) {
      const label = off === 0 ? 'Today' : off === 1 ? 'Tomorrow'
        : new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'short' }).format(base);
      groups.push({ label, slots });
    }
  }
  return groups;
}

/** Server-side re-check of a chosen pickup time (small tolerance for time spent on the checkout page). */
export function validatePickup(iso: string, r: PickupRules, now = new Date()): boolean {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  const ms = d.getTime();
  if (ms < now.getTime() + r.prep_time_minutes * 60_000 - 10 * 60_000) return false;
  if (ms > now.getTime() + 4 * 24 * 3_600_000) return false;
  const p = lagosParts(d);
  const hrs = r.opening_hours[KEYS[new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()]];
  if (!hrs || hrs.closed) return false;
  const open = toMin(hrs.open), close = toMin(hrs.close), t = p.h * 60 + p.min;
  return t >= open && t <= close - r.pickup_slot_minutes && (t - open) % r.pickup_slot_minutes === 0;
}

export function formatLagos(iso: string) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(new Date(iso));
}

/** Start of a day in Abuja time (00:00 at UTC+1). offsetDays=0 is today, 7 is a week ago. */
export function lagosDayStart(offsetDays = 0) {
  const p = lagosParts(new Date());
  const base = new Date(Date.UTC(p.y, p.m - 1, p.d - offsetDays));
  return at(base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate(), 0);
}
