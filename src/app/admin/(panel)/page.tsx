import Link from 'next/link';
import { requireStaff } from '@/lib/auth';
import { PAY_LABEL, STATUS_LABEL } from '@/lib/order-ui';
import { NotificationsCard } from '@/components/admin/NotificationsCard';
import { formatNaira } from '@/lib/format';
import { formatLagos, lagosDayStart } from '@/lib/pickup';
import { cx } from '@/lib/format';
import type { OrderStatus, PaymentStatus } from '@/types';

export const metadata = { title: 'Overview' };
export const dynamic = 'force-dynamic';

const RANGES = [{ key: 'today', label: 'Today', days: 0 }, { key: '7d', label: 'Last 7 days', days: 6 }, { key: '30d', label: 'Last 30 days', days: 29 }];
type Slim = { id: string; reference: string; customer_name: string; status: OrderStatus; payment_status: PaymentStatus; total_kobo: number; created_at: string };

export default async function Overview({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range: r } = await searchParams;
  const range = RANGES.find((x) => x.key === r) ?? RANGES[0];
  const { sb, profile } = await requireStaff();
  const isAdmin = profile.role === 'admin';

  const [{ data }, { count: toCheck }] = await Promise.all([
    sb.from('orders').select('id,reference,customer_name,status,payment_status,total_kobo,created_at')
      .gte('created_at', lagosDayStart(range.days).toISOString()).order('created_at', { ascending: false }).limit(5000),
    sb.from('orders').select('*', { count: 'exact', head: true }).eq('payment_status', 'receipt_submitted').neq('status', 'cancelled'),
  ]);
  const orders = (data ?? []) as Slim[];
  const live = orders.filter((o) => o.status !== 'cancelled');
  const n = (f: (o: Slim) => boolean) => orders.filter(f).length;
  const revenue = live.filter((o) => o.payment_status === 'paid').reduce((s, o) => s + o.total_kobo, 0);

  let menu: number[] = [];
  if (isAdmin) {
    const c = async (q: any) => (await q).count ?? 0; // eslint-disable-line @typescript-eslint/no-explicit-any
    menu = await Promise.all([
      c(sb.from('menu_items').select('*', { count: 'exact', head: true }).eq('is_active', true)),
      c(sb.from('menu_items').select('*', { count: 'exact', head: true }).eq('is_active', true).eq('is_available', false)),
    ]);
  }

  const Stat = ({ v, label, dark = false }: { v: number | string; label: string; dark?: boolean }) => (
    <div className={cx('rounded-3xl border-2 border-ink p-5 shadow-[4px_4px_0_0_#111]', dark ? 'bg-sun' : 'bg-paper')}>
      <p className="font-display text-5xl">{v}</p><p className="mt-1 text-sm font-semibold text-ink/65">{label}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Dashboard</p><h1 className="font-display mt-3 text-5xl sm:text-6xl">Welcome{profile.full_name ? `, ${profile.full_name}` : ''}</h1></div>
        <div className="flex gap-2" role="tablist" aria-label="Date range">
          {RANGES.map((x) => (
            <Link key={x.key} href={`/admin?range=${x.key}`} role="tab" aria-selected={x.key === range.key}
              className={cx('rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold', x.key === range.key ? 'bg-ink text-sun' : 'bg-paper hover:bg-sun')}>{x.label}</Link>
          ))}
        </div>
      </div>

      {(toCheck ?? 0) > 0 && (
        <Link href="/admin/orders" className="block rounded-3xl border-2 border-ink bg-sun p-5 shadow-[5px_5px_0_0_#111]">
          <p className="font-display text-3xl">{toCheck} receipt{toCheck === 1 ? '' : 's'} waiting to be checked</p>
          <p className="text-sm font-semibold">Open orders to confirm or reject the payment →</p>
        </Link>
      )}

      <NotificationsCard
        pushConfigured={!!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && !!process.env.VAPID_PRIVATE_KEY}
        telegramConfigured={!!process.env.TELEGRAM_BOT_TOKEN && !!process.env.TELEGRAM_CHAT_ID}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <Stat v={live.length} label={`Orders (${range.label.toLowerCase()})`} />
        <Stat v={n((o) => o.status === 'pending')} label="New" />
        <Stat v={n((o) => o.status === 'confirmed' || o.status === 'preparing')} label="Being prepared" />
        <Stat v={n((o) => o.status === 'ready')} label="Ready for pickup" />
        <Stat v={n((o) => o.status === 'completed')} label="Completed" />
        <Stat v={formatNaira(revenue)} label="Revenue (paid orders)" dark />
      </div>

      <section className="rounded-3xl border-2 border-ink bg-paper p-6">
        <div className="flex items-center justify-between"><h2 className="font-display text-3xl">Recent orders</h2><Link href="/admin/orders" className="text-sm font-bold underline">Live board</Link></div>
        {orders.length === 0 ? <p className="mt-3 text-sm text-ink/60">No orders in this period yet.</p> : (
          <ul className="mt-4 divide-y divide-ink/10">
            {orders.slice(0, 8).map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:bg-soft">
                  <span><b>{o.reference}</b> · {o.customer_name}<span className="block text-xs text-ink/55">{formatLagos(o.created_at)}</span></span>
                  <span className="text-right text-sm"><b>{formatNaira(o.total_kobo)}</b><span className="block text-xs text-ink/60">{STATUS_LABEL[o.status]} · {PAY_LABEL[o.payment_status]}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {isAdmin && (
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/admin/menu/new" className="btn btn-primary">Add a meal</Link>
          <Link href="/admin/menu" className="btn btn-outline">Menu ({menu[0] ?? 0} live{menu[1] ? `, ${menu[1]} sold out` : ''})</Link>
          <Link href="/admin/settings" className="btn btn-outline">Settings</Link>
        </div>
      )}
    </div>
  );
}
