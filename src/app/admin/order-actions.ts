'use server';
import { revalidatePath } from 'next/cache';
import { requireStaff } from '@/lib/auth';
import { NEXT_STATUS, canAdvance } from '@/lib/order-ui';
import { str } from '@/lib/validate';
import { BOARD_COLS, DONE_STATUSES, PAGE_SIZE } from '@/lib/orders-query';
import type { BoardOrder } from '@/lib/order-ui';
import type { OrderStatus } from '@/types';

function refresh(id?: string) {
  revalidatePath('/admin/orders'); revalidatePath('/admin');
  if (id) revalidatePath(`/admin/orders/${id}`);
}

/** Move an order forward (or cancel it). Rules are enforced here, not just by the buttons. */
export async function setOrderStatus(fd: FormData) {
  const { sb, user } = await requireStaff();
  const id = str(fd.get('id'), 60);
  const to = str(fd.get('to'), 20) as OrderStatus;
  if (!id || !to) return;
  const { data: o } = await sb.from('orders').select('id,status,payment_method,payment_status').eq('id', id).maybeSingle();
  if (!o || !NEXT_STATUS[o.status as OrderStatus]?.includes(to)) return;
  if (to !== 'cancelled' && !canAdvance(o)) return; // never prepare an unpaid transfer order

  const patch: Record<string, unknown> = { status: to };
  if (to === 'cancelled') {
    patch.expires_at = null;
    if (o.payment_status === 'awaiting_payment' || o.payment_status === 'rejected') patch.payment_status = 'expired';
  }
  if (to === 'completed' && o.payment_method === 'pay_on_pickup' && o.payment_status !== 'paid') {
    Object.assign(patch, { payment_status: 'paid', payment_confirmed_by: user.id, payment_confirmed_at: new Date().toISOString() });
  }
  await sb.from('orders').update(patch).eq('id', id).eq('status', o.status);
  refresh(id);
}

/** Staff has checked the money in the bank account. */
export async function confirmPayment(fd: FormData) {
  const { sb, user } = await requireStaff();
  const id = str(fd.get('id'), 60);
  if (!id) return;
  const { data: o } = await sb.from('orders').select('id,status,payment_method,payment_status').eq('id', id).maybeSingle();
  if (!o || o.payment_method !== 'bank_transfer' || o.status === 'cancelled') return;
  if (!['receipt_submitted', 'awaiting_payment', 'rejected'].includes(o.payment_status)) return;
  await sb.from('orders').update({
    payment_status: 'paid', payment_confirmed_by: user.id, payment_confirmed_at: new Date().toISOString(),
    payment_rejection_reason: null, expires_at: null, status: o.status === 'pending' ? 'confirmed' : o.status,
  }).eq('id', id);
  refresh(id);
}

/** Receipt is wrong/unclear: customer gets a reason and a fresh window to upload again. */
export async function rejectPayment(fd: FormData) {
  const { sb } = await requireStaff();
  const id = str(fd.get('id'), 60);
  const reason = str(fd.get('reason'), 200);
  if (!id || reason.length < 3) return;
  const { data: o } = await sb.from('orders').select('id,status,payment_method,payment_status').eq('id', id).maybeSingle();
  if (!o || o.payment_method !== 'bank_transfer' || o.status === 'cancelled' || o.payment_status !== 'receipt_submitted') return;
  const { data: s } = await sb.from('settings').select('unpaid_expiry_minutes').eq('id', 1).maybeSingle();
  const mins = (s?.unpaid_expiry_minutes as number | undefined) ?? 20;
  await sb.from('orders').update({
    payment_status: 'rejected', payment_rejection_reason: reason, expires_at: new Date(Date.now() + mins * 60_000).toISOString(),
  }).eq('id', id).eq('payment_status', 'receipt_submitted');
  refresh(id);
}

/** Next page of finished orders (cursor = created_at of the oldest one already shown). Staff only. */
export async function loadMoreOrders(before: string): Promise<{ rows: BoardOrder[]; hasMore: boolean }> {
  const { sb } = await requireStaff();
  if (!before || Number.isNaN(new Date(before).getTime())) return { rows: [], hasMore: false };
  const { data } = await sb.from('orders').select(BOARD_COLS).in('status', DONE_STATUSES)
    .lt('created_at', before).order('created_at', { ascending: false }).limit(PAGE_SIZE + 1);
  const rows = (data ?? []) as unknown as BoardOrder[];
  return { rows: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE };
}
