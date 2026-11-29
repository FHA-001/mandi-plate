'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { bool, intIn, isHttpUrl, isOurMediaUrl, nairaToKobo, slugify, str } from '@/lib/validate';
import type { OptionGroup } from '@/types';

export type FormState = { error?: string; ok?: string };

function refreshPublic() {
  revalidatePath('/'); revalidatePath('/menu'); revalidatePath('/admin/menu'); revalidatePath('/admin/categories'); revalidatePath('/admin');
}

/* ---------------- Categories ---------------- */
export async function createCategory(_p: FormState, fd: FormData): Promise<FormState> {
  const { sb } = await requireAdmin();
  const name = str(fd.get('name'), 80);
  if (!name) return { error: 'Enter a category name.' };
  const sort = intIn(str(fd.get('sort_order'), 6) || '0', 0, 9999) ?? 0;
  let slug = slugify(name);
  let { error } = await sb.from('categories').insert({ name, slug, sort_order: sort });
  if (error?.code === '23505') {
    slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
    ({ error } = await sb.from('categories').insert({ name, slug, sort_order: sort }));
  }
  if (error) return { error: 'Could not add the category.' };
  refreshPublic();
  return { ok: 'Category added.' };
}

export async function updateCategory(_p: FormState, fd: FormData): Promise<FormState> {
  const { sb } = await requireAdmin();
  const id = str(fd.get('id'), 60);
  const name = str(fd.get('name'), 80);
  const sort = intIn(str(fd.get('sort_order'), 6), 0, 9999);
  if (!id || !name || sort === null) return { error: 'Check the name and order number.' };
  const { error } = await sb.from('categories').update({ name, sort_order: sort, is_active: bool(fd.get('is_active')) }).eq('id', id);
  if (error) return { error: 'Could not save.' };
  refreshPublic();
  return { ok: 'Saved.' };
}

export async function deleteCategory(fd: FormData) {
  const { sb } = await requireAdmin();
  const id = str(fd.get('id'), 60);
  if (id) await sb.from('categories').delete().eq('id', id);
  refreshPublic();
}

/* ---------------- Menu items ---------------- */
function parseOptionGroups(raw: string): OptionGroup[] | string {
  let data: unknown;
  try { data = JSON.parse(raw || '[]'); } catch { return 'Options are invalid.'; }
  if (!Array.isArray(data) || data.length > 6) return 'Use at most 6 option groups.';
  const used = new Set<string>();
  const out: OptionGroup[] = [];
  for (const [gi, g] of data.entries()) {
    const name = typeof g?.name === 'string' ? g.name.trim().slice(0, 60) : '';
    if (!name) return 'Every option group needs a name (e.g. "Choose your meat").';
    if (!Array.isArray(g.options) || g.options.length < 1 || g.options.length > 20) return `"${name}" needs 1 to 20 choices.`;
    let gid = slugify(name); if (used.has(gid)) gid = `${gid}-${gi}`; used.add(gid);
    const oused = new Set<string>(); const options = [];
    for (const [oi, o] of g.options.entries()) {
      const oname = typeof o?.name === 'string' ? o.name.trim().slice(0, 60) : '';
      const price = Number(o?.price_kobo);
      if (!oname) return `Every choice in "${name}" needs a name.`;
      if (!Number.isInteger(price) || price < 0 || price > 100_000_000) return `Check the extra price for "${oname}".`;
      let oid = slugify(oname); if (oused.has(oid)) oid = `${oid}-${oi}`; oused.add(oid);
      options.push({ id: oid, name: oname, price_kobo: price });
    }
    out.push({ id: gid, name, required: !!g.required, multiple: !!g.multiple, options });
  }
  return out;
}

export async function saveItem(_p: FormState, fd: FormData): Promise<FormState> {
  const { sb } = await requireAdmin();
  const id = str(fd.get('id'), 60);
  const name = str(fd.get('name'), 120);
  const price = nairaToKobo(str(fd.get('price_naira'), 20));
  const sort = intIn(str(fd.get('sort_order'), 6) || '0', 0, 9999);
  const image_url = str(fd.get('image_url'), 600);
  const video_url = str(fd.get('video_url'), 600);
  const category_id = str(fd.get('category_id'), 60) || null;
  if (!name) return { error: 'Enter the meal name.' };
  if (price === null) return { error: 'Enter a valid price in naira (e.g. 12500).' };
  if (sort === null) return { error: 'Order number must be a whole number.' };
  if (!isOurMediaUrl(image_url) || !isOurMediaUrl(video_url)) return { error: 'Photo/video must be uploaded with the uploader.' };
  const groups = parseOptionGroups(str(fd.get('option_groups'), 20000));
  if (typeof groups === 'string') return { error: groups };

  const row = {
    name, category_id, description: str(fd.get('description'), 800) || null, price_kobo: price,
    image_url: image_url || null, poster_url: image_url || null, video_url: video_url || null,
    option_groups: groups, sort_order: sort,
    is_available: bool(fd.get('is_available')), is_featured: bool(fd.get('is_featured')), is_active: bool(fd.get('is_active')),
  };

  if (id) {
    const { error } = await sb.from('menu_items').update(row).eq('id', id);
    if (error) return { error: 'Could not save the meal.' };
  } else {
    let slug = slugify(name);
    let { error } = await sb.from('menu_items').insert({ ...row, slug });
    if (error?.code === '23505') {
      slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
      ({ error } = await sb.from('menu_items').insert({ ...row, slug }));
    }
    if (error) return { error: 'Could not add the meal.' };
  }
  refreshPublic();
  redirect('/admin/menu');
}

export async function deleteItem(fd: FormData) {
  const { sb } = await requireAdmin();
  const id = str(fd.get('id'), 60);
  if (id) await sb.from('menu_items').delete().eq('id', id);
  refreshPublic();
}

const FLAGS = ['is_available', 'is_featured', 'is_active'] as const;
export async function setItemFlag(fd: FormData) {
  const { sb } = await requireAdmin();
  const id = str(fd.get('id'), 60);
  const field = str(fd.get('field'), 20) as (typeof FLAGS)[number];
  if (!id || !FLAGS.includes(field)) return;
  await sb.from('menu_items').update({ [field]: fd.get('value') === 'true' }).eq('id', id);
  refreshPublic();
}

/* ---------------- Settings ---------------- */
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function saveSettings(_p: FormState, fd: FormData): Promise<FormState> {
  const { sb } = await requireAdmin();
  const hours: Record<string, { closed: boolean; open: string; close: string }> = {};
  for (const d of DAYS) {
    const closed = bool(fd.get(`${d}_closed`));
    const open = str(fd.get(`${d}_open`), 5); const close = str(fd.get(`${d}_close`), 5);
    if (!closed) {
      if (!TIME.test(open) || !TIME.test(close)) return { error: `Check the opening times for ${d.toUpperCase()}.` };
      if (open >= close) return { error: `Closing time must be after opening time (${d.toUpperCase()}).` };
    }
    hours[d] = { closed, open: TIME.test(open) ? open : '10:00', close: TIME.test(close) ? close : '22:00' };
  }
  const prep = intIn(str(fd.get('prep_time_minutes'), 4), 0, 600);
  const slot = intIn(str(fd.get('pickup_slot_minutes'), 4), 5, 120);
  const expiry = intIn(str(fd.get('unpaid_expiry_minutes'), 5), 5, 1440);
  const fee = nairaToKobo(str(fd.get('service_fee_naira'), 12) || '0', 1_000_000);
  if (prep === null) return { error: 'Preparation time must be 0 to 600 minutes.' };
  if (slot === null) return { error: 'Pickup slot length must be 5 to 120 minutes.' };
  if (expiry === null) return { error: 'Unpaid-order expiry must be 5 to 1440 minutes.' };
  if (fee === null) return { error: 'Service fee is not valid.' };
  const retention = intIn(str(fd.get('pii_retention_hours'), 5), 12, 720);
  if (retention === null) return { error: 'Choose how long to keep customer details.' };

  const acct = str(fd.get('bank_account_number'), 20).replace(/\s/g, '');
  if (acct && !/^\d{10}$/.test(acct)) return { error: 'Account number must be exactly 10 digits.' };
  const urls = ['map_url', 'instagram_url', 'facebook_url', 'tiktok_url'].map((k) => str(fd.get(k), 300));
  if (!urls.every(isHttpUrl)) return { error: 'Links must start with https://' };
  const bank = bool(fd.get('bank_transfer_enabled'));
  const pop = bool(fd.get('pay_on_pickup_enabled'));
  if (!bank && !pop) return { error: 'Enable at least one payment method.' };
  const name = str(fd.get('restaurant_name'), 80);
  if (!name) return { error: 'Restaurant name is required.' };
  const bankName = str(fd.get('bank_name'), 80), acctName = str(fd.get('bank_account_name'), 120);
  if (bank && (!bankName || !acctName || !acct)) return { error: 'Bank transfer is on: fill bank name, account name and account number (or switch it off).' };

  const { error } = await sb.from('settings').update({
    restaurant_name: name, tagline: str(fd.get('tagline'), 120) || null, phone: str(fd.get('phone'), 20) || null,
    whatsapp: str(fd.get('whatsapp'), 20) || null, email: str(fd.get('email'), 120) || null, address: str(fd.get('address'), 300) || null,
    map_url: urls[0] || null, instagram_url: urls[1] || null, facebook_url: urls[2] || null, tiktok_url: urls[3] || null,
    opening_hours: hours, pickup_enabled: bool(fd.get('pickup_enabled')), prep_time_minutes: prep, pickup_slot_minutes: slot,
    service_fee_kobo: fee, bank_transfer_enabled: bank, pay_on_pickup_enabled: pop,
    bank_name: bankName || null, bank_account_name: acctName || null, bank_account_number: acct || null,
    unpaid_expiry_minutes: expiry, pii_retention_hours: retention,
  }).eq('id', 1);
  if (error) return { error: 'Could not save settings.' };
  revalidatePath('/', 'layout');
  return { ok: 'Settings saved.' };
}

/* ---------------- Staff ---------------- */
export async function setStaffRole(fd: FormData) {
  const { sb, user } = await requireAdmin();
  const id = str(fd.get('id'), 60); const role = str(fd.get('role'), 10);
  if (!id || id === user.id || !['admin', 'staff'].includes(role)) return; // you cannot change your own role
  await sb.from('profiles').update({ role }).eq('id', id);
  revalidatePath('/admin/staff');
}
export async function setStaffActive(fd: FormData) {
  const { sb, user } = await requireAdmin();
  const id = str(fd.get('id'), 60);
  if (!id || id === user.id) return; // you cannot deactivate yourself
  await sb.from('profiles').update({ is_active: fd.get('value') === 'true' }).eq('id', id);
  revalidatePath('/admin/staff');
}
