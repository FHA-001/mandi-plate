import { requireStaff } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { OrdersBoard } from '@/components/admin/OrdersBoard';
import { lagosDayStart } from '@/lib/pickup';
import type { OrderRow } from '@/lib/order-ui';

export const metadata = { title: 'Orders' };
export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const { sb } = await requireStaff();
  try { await createAdminClient().rpc('expire_unpaid_orders'); } catch { /* secret key not set yet */ }
  const since = lagosDayStart(1).toISOString(); // yesterday 00:00 onwards, plus anything still open
  const { data } = await sb.from('orders').select('*, order_items(*)')
    .or(`status.in.(pending,confirmed,preparing,ready),created_at.gte.${since}`)
    .order('created_at', { ascending: false }).limit(300);
  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Orders</p><h1 className="font-display mt-3 text-5xl sm:text-6xl">Live orders</h1></div>
      <OrdersBoard orders={(data ?? []) as OrderRow[]} />
    </div>
  );
}
