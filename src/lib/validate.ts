export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'item';

export const str = (v: FormDataEntryValue | null, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const bool = (v: FormDataEntryValue | null) => v === 'on' || v === 'true';

/** "2,500" or "2500.50" naira -> kobo integer, or null if invalid */
export function nairaToKobo(v: string, maxNaira = 10_000_000): number | null {
  const n = Number(v.replace(/[, ]/g, ''));
  if (!Number.isFinite(n) || n < 0 || n > maxNaira) return null;
  return Math.round(n * 100);
}

export function intIn(v: string, min: number, max: number): number | null {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}

/** Only accept media URLs that point to OUR public "media" storage bucket */
export function isOurMediaUrl(u: string) {
  if (!u) return true;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return !!base && u.startsWith(`${base}/storage/v1/object/public/media/`);
}

export function isHttpUrl(u: string) {
  if (!u) return true;
  try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:'; } catch { return false; }
}
