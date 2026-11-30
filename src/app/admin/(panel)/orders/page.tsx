import { after } from 'next/server';
import { requireStaff } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { OrdersBoard } from '@/components/admin/OrdersBoard';
import { ACTIVE_STATUSES, BOARD_COLS, DONE_STATUSES, PAGE_SIZE } from '@/lib/orders-query';
import type { BoardOrder } from '@/lib/order-ui';

export const metadata = { title: 'Orders' };
export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const { sb } = await requireStaff();
  // Cancel overdue unpaid orders AFTER the page is sent, so it never slows the page down.
  after(async () => { try { await createAdminClient().rpc('expire_unpaid_orders'); } catch { /* secret key not set */ } });

  // Two small queries in parallel: everything still being worked on, plus the latest finished orders (20 per page).
  const [active, done] = await Promise.all([
    sb.from('orders').select(BOARD_COLS).in('status', ACTIVE_STATUSES).order('created_at', { ascending: false }).limit(100),
    sb.from('orders').select(BOARD_COLS).in('status', DONE_STATUSES).order('created_at', { ascending: false }).limit(PAGE_SIZE + 1),
  ]);
  const finished = (done.data ?? []) as unknown as BoardOrder[];
  const orders = [...((active.data ?? []) as unknown as BoardOrder[]), ...finished.slice(0, PAGE_SIZE)];

  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Orders</p><h1 className="font-display mt-3 text-5xl sm:text-6xl">Live orders</h1></div>
      <OrdersBoard orders={orders} hasMore={finished.length > PAGE_SIZE} />
    </div>
  );
}
