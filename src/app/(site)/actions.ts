'use server';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { REF_RE, newReference, normalizePhone, parseLines, priceCart, type LineInput } from '@/lib/orders';
import { validatePickup, formatLagos } from '@/lib/pickup';
import { notifyStaff } from '@/lib/notify';
import { formatNaira } from '@/lib/format';
import { str } from '@/lib/validate';

export type FormState = { error?: string; ok?: string };

/** Live, server-checked prices for the checkout page. */
export async function quoteCart(lines: LineInput[]): Promise<{ ok: true; subtotal: number } | { ok: false; error: string }> {
  const parsed = parseLines(lines);
  if (!parsed) return { ok: false, error: 'Your cart is empty or invalid.' };
  const r = await priceCart(createAdminClient(), parsed);
  return 'error' in r ? { ok: false, error: r.error } : { ok: true, subtotal: r.subtotal };
}

export async function createOrder(_p: FormState, fd: FormData): Promise<FormState> {
  if (str(fd.get('website'), 50)) return { error: 'Something went wrong. Please try again.' }; // honeypot for bots

  let raw: unknown;
  try { raw = JSON.parse(str(fd.get('cart'), 30000) || '[]'); } catch { return { error: 'Your cart could not be read.' }; }
  const lines = parseLines(raw);
  if (!lines) return { error: 'Your cart is empty or invalid.' };

  const name = str(fd.get('name'), 120);
  const phone = normalizePhone(str(fd.get('phone'), 30));
  const email = str(fd.get('email'), 120);
  const notes = str(fd.get('notes'), 500);
  const method = str(fd.get('method'), 20);
  const pickup = str(fd.get('pickup'), 40);
  if (name.length < 2) return { error: 'Please enter your full name.' };
  if (!phone) return { error: 'Enter a valid Nigerian phone number (e.g. 0803 123 4567).' };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'That email address does not look right.' };
  if (method !== 'bank_transfer' && method !== 'pay_on_pickup') return { error: 'Choose how you will pay.' };

  const sb = createAdminClient();
  await sb.rpc('expire_unpaid_orders');

  const { data: s } = await sb.from('settings').select('*').eq('id', 1).single();
  if (!s) return { error: 'The restaurant is not set up yet. Please try again later.' };
  if (!s.pickup_enabled) return { error: 'We are not taking pickup orders right now.' };
  if (method === 'bank_transfer' && !s.bank_transfer_enabled) return { error: 'Bank transfer is not available. Choose another payment option.' };
  if (method === 'pay_on_pickup' && !s.pay_on_pickup_enabled) return { error: 'Pay on pickup is not available. Choose another payment option.' };
  if (!validatePickup(pickup, s)) return { error: 'That pickup time is no longer available. Please choose another.' };

  const priced = await priceCart(sb, lines);
  if ('error' in priced) return { error: priced.error };

  // Simple abuse limit: too many unpaid transfer orders from one phone
  const since = new Date(Date.now() - 60 * 60_000).toISOString();
  const { count } = await sb.from('orders').select('*', { count: 'exact', head: true })
    .eq('phone', phone).eq('payment_status', 'awaiting_payment').gte('created_at', since);
  if ((count ?? 0) >= 3) return { error: 'You have several unpaid orders open. Please complete or wait for them to expire before ordering again.' };

  const fee = s.service_fee_kobo as number;
  const row = {
    customer_name: name, phone, email: email || null, notes: notes || null, pickup_time: new Date(pickup).toISOString(),
    subtotal_kobo: priced.subtotal, service_fee_kobo: fee, total_kobo: priced.subtotal + fee,
    payment_method: method,
    payment_status: method === 'bank_transfer' ? 'awaiting_payment' : 'pay_on_pickup',
    expires_at: method === 'bank_transfer' ? new Date(Date.now() + (s.unpaid_expiry_minutes as number) * 60_000).toISOString() : null,
  };

  let ref = '';
  let orderId = '';
  for (let i = 0; i < 4 && !orderId; i++) {
    ref = newReference();
    const { data, error } = await sb.from('orders').insert({ ...row, reference: ref }).select('id').single();
    if (data) orderId = data.id;
    else if (error?.code !== '23505') return { error: 'We could not place your order. Please try again.' };
  }
  if (!orderId) return { error: 'We could not place your order. Please try again.' };

  const { error: itemsErr } = await sb.from('order_items').insert(priced.lines.map((l) => ({
    order_id: orderId, menu_item_id: l.itemId, name_snapshot: l.name, unit_price_kobo: l.unit_kobo,
    quantity: l.quantity, selected_options: l.options, line_total_kobo: l.line_kobo,
  })));
  if (itemsErr) {
    await sb.from('orders').delete().eq('id', orderId);
    return { error: 'We could not place your order. Please try again.' };
  }
  const summary = priced.lines.slice(0, 3).map((l) => `${l.quantity}× ${l.name}`).join(', ') + (priced.lines.length > 3 ? ` +${priced.lines.length - 3} more` : '');
  after(() => notifyStaff({
    title: `🆕 New order ${ref}`,
    body: `${summary}\n${formatNaira(priced.subtotal + fee)} · ${method === 'bank_transfer' ? 'Bank transfer (waiting for payment)' : 'Pay on pickup'}\nPickup: ${formatLagos(row.pickup_time)}`,
    url: `/admin/orders/${orderId}`, tag: ref,
  }));
  redirect(method === 'bank_transfer' ? `/order/${ref}/pay?new=1` : `/order/${ref}?new=1`);
}

/* ---------- receipt upload ("I've paid") ---------- */
function sniff(b: Uint8Array): { ext: string; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: 'png', type: 'image/png' };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return { ext: 'webp', type: 'image/webp' };
  return null;
}

export async function submitReceipt(_p: FormState, fd: FormData): Promise<FormState> {
  const ref = str(fd.get('ref'), 20).toUpperCase();
  if (!REF_RE.test(ref)) return { error: 'Order not found.' };
  const file = fd.get('receipt');
  if (!(file instanceof File) || file.size === 0) return { error: 'Please choose your receipt image first.' };
  if (file.size > 4 * 1024 * 1024) return { error: 'That image is too large. Try a smaller screenshot.' };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) return { error: 'Please upload a JPG, PNG or WebP image of your receipt.' };

  const sb = createAdminClient();
  await sb.rpc('expire_unpaid_orders');
  const { data: o } = await sb.from('orders').select('id,status,payment_method,payment_status,expires_at,receipt_path,total_kobo').eq('reference', ref).maybeSingle();
  if (!o) return { error: 'Order not found.' };
  if (o.payment_method !== 'bank_transfer') return { error: 'This order is paid on pickup.' };
  if (o.status === 'cancelled' || o.payment_status === 'expired') return { error: 'This order has expired. Please contact us on WhatsApp with your order reference.' };
  if (o.payment_status === 'receipt_submitted') return { error: 'We already have your receipt and are confirming it.' };
  if (o.payment_status === 'paid') return { error: 'This order is already paid.' };
  if (o.payment_status !== 'awaiting_payment' && o.payment_status !== 'rejected') return { error: 'This order cannot accept a receipt.' };

  const path = `${o.id}/${randomUUID()}.${kind.ext}`;
  const up = await sb.storage.from('receipts').upload(path, bytes, { contentType: kind.type, upsert: false });
  if (up.error) return { error: 'Upload failed. Please try again.' };

  const { data: updated, error } = await sb.from('orders').update({
    receipt_path: path, receipt_uploaded_at: new Date().toISOString(), payment_status: 'receipt_submitted',
    payment_rejection_reason: null, expires_at: null,
  }).eq('id', o.id).in('payment_status', ['awaiting_payment', 'rejected']).select('id');
  if (error || !updated?.length) {
    await sb.storage.from('receipts').remove([path]);
    return { error: 'Could not submit your receipt. Please try again.' };
  }
  if (o.receipt_path) await sb.storage.from('receipts').remove([o.receipt_path as string]);
  after(() => notifyStaff({
    title: `🧾 Receipt uploaded ${ref}`,
    body: `${formatNaira(o.total_kobo as number)}\nCheck your bank app, then confirm or reject the payment.`,
    url: `/admin/orders/${o.id}`, tag: ref,
  }));
  redirect(`/order/${ref}?receipt=1`);
}

/* ---------- find an order again ---------- */
export async function trackOrder(_p: FormState, fd: FormData): Promise<FormState> {
  const ref = str(fd.get('ref'), 20).toUpperCase().replace(/\s/g, '');
  const phone = normalizePhone(str(fd.get('phone'), 30));
  const notFound = { error: 'We could not find an order with those details.' };
  if (!REF_RE.test(ref) || !phone) return notFound;
  const { data } = await createAdminClient().from('orders').select('id').eq('reference', ref).eq('phone', phone).maybeSingle();
  if (!data) return notFound;
  redirect(`/order/${ref}`);
}
