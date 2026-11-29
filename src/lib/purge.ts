import 'server-only';
import { createAdminClient } from './supabase/admin';

/**
 * Privacy cleanup. Removes customer name, phone, email, notes and the receipt image from finished orders
 * after the retention time set in Settings (default 48 hours). Totals/items stay for accounting, with no personal data.
 */
export async function runPurge(): Promise<{ orders: number; receipts: number }> {
  const sb = createAdminClient();
  const { data: s } = await sb.from('settings').select('pii_retention_hours').eq('id', 1).single();
  const hours = (s?.pii_retention_hours as number | undefined) ?? 48;
  const cutoff = new Date(Date.now() - hours * 3_600_000).toISOString();

  const { data } = await sb.from('orders').select('id,receipt_path').is('pii_purged_at', null)
    .or(`and(status.eq.cancelled,updated_at.lt.${cutoff}),and(status.neq.cancelled,pickup_time.lt.${cutoff},updated_at.lt.${cutoff})`)
    .limit(500);
  const rows = data ?? [];
  if (rows.length === 0) return { orders: 0, receipts: 0 };

  const paths = rows.map((r) => r.receipt_path as string | null).filter((p): p is string => !!p);
  if (paths.length) {
    const { error } = await sb.storage.from('receipts').remove(paths);
    if (error) throw new Error('Could not delete receipt images');
  }
  const { error } = await sb.from('orders').update({
    customer_name: 'Deleted', phone: 'deleted', email: null, notes: null, receipt_path: null,
    payment_rejection_reason: null, pii_purged_at: new Date().toISOString(),
  }).in('id', rows.map((r) => r.id));
  if (error) throw new Error('Could not clear customer details');
  return { orders: rows.length, receipts: paths.length };
}
