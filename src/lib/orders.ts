import 'server-only';
import { randomBytes } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { MenuItem } from '@/types';
import { formatNaira } from './format';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I to avoid mix-ups
export function newReference() {
  const b = randomBytes(8);
  return 'MP-' + Array.from(b, (x) => ALPHABET[x % ALPHABET.length]).join('');
}
export const REF_RE = /^MP-[A-Z2-9]{8}$/;

/** 0803..., +234803..., 234803... -> 0803XXXXXXX, or null if it is not a Nigerian mobile number */
export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, '');
  if (d.startsWith('234') && d.length === 13) d = '0' + d.slice(3);
  return /^0[789]\d{9}$/.test(d) ? d : null;
}

export type LineInput = { itemId: string; quantity: number; picks: Record<string, string[]> };
export type PricedLine = {
  itemId: string; name: string; quantity: number; unit_kobo: number; line_kobo: number;
  options: { group: string; option: string; price_kobo: number }[];
};

export function parseLines(raw: unknown): LineInput[] | null {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > 30) return null;
  const out: LineInput[] = [];
  for (const r of raw) {
    if (!r || typeof r.itemId !== 'string' || !Number.isInteger(r.quantity) || r.quantity < 1 || r.quantity > 20) return null;
    const picks: Record<string, string[]> = {};
    if (r.picks && typeof r.picks === 'object') {
      for (const [g, v] of Object.entries(r.picks as Record<string, unknown>)) {
        if (!Array.isArray(v) || v.some((x) => typeof x !== 'string') || v.length > 20) return null;
        picks[g] = v as string[];
      }
    }
    out.push({ itemId: r.itemId, quantity: r.quantity, picks });
  }
  return out;
}

/** Works out the REAL prices from the database. Never trusts prices sent by the browser. */
export async function priceCart(sb: SupabaseClient, input: LineInput[]): Promise<{ lines: PricedLine[]; subtotal: number } | { error: string }> {
  const ids = [...new Set(input.map((l) => l.itemId))];
  const { data, error } = await sb.from('menu_items').select('*').in('id', ids);
  if (error) return { error: 'Could not load the menu. Please try again.' };
  const byId = new Map((data as MenuItem[]).map((m) => [m.id, m] as [string, MenuItem]));
  const lines: PricedLine[] = [];
  let subtotal = 0;
  for (const l of input) {
    const item = byId.get(l.itemId);
    if (!item || !item.is_active) return { error: 'A meal in your cart is no longer on the menu. Please remove it.' };
    if (!item.is_available) return { error: `"${item.name}" is sold out. Please remove it from your cart.` };
    let unit = item.price_kobo;
    const options: PricedLine['options'] = [];
    for (const g of item.option_groups) {
      const chosen = l.picks[g.id] ?? [];
      if (new Set(chosen).size !== chosen.length) return { error: `Check your choices for "${item.name}".` };
      if (g.required && chosen.length < 1) return { error: `Please choose: ${g.name} (${item.name}).` };
      if (!g.multiple && chosen.length > 1) return { error: `Choose only one: ${g.name} (${item.name}).` };
      for (const oid of chosen) {
        const o = g.options.find((x) => x.id === oid);
        if (!o) return { error: `"${item.name}" has changed. Please re-add it to your cart.` };
        unit += o.price_kobo;
        options.push({ group: g.name, option: o.name, price_kobo: o.price_kobo });
      }
    }
    for (const gid of Object.keys(l.picks)) {
      if (l.picks[gid].length && !item.option_groups.some((g) => g.id === gid)) return { error: `"${item.name}" has changed. Please re-add it to your cart.` };
    }
    const line = unit * l.quantity;
    subtotal += line;
    lines.push({ itemId: item.id, name: item.name, quantity: l.quantity, unit_kobo: unit, line_kobo: line, options });
  }
  if (subtotal > 100_000_000) return { error: `Orders are limited to ${formatNaira(100_000_000)}.` };
  return { lines, subtotal };
}
