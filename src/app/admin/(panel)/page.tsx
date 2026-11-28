import Link from 'next/link';
import { requireStaff } from '@/lib/auth';

export const metadata = { title: 'Overview' };

export default async function Overview() {
  const { sb, profile } = await requireStaff();
  const isAdmin = profile.role === 'admin';
  const count = async (table: string, filter?: (q: any) => any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    let q = sb.from(table).select('*', { count: 'exact', head: true });
    if (filter) q = filter(q);
    const { count: c } = await q; return c ?? 0;
  };
  const [items, soldOut, cats] = isAdmin ? await Promise.all([
    count('menu_items', (q) => q.eq('is_active', true)),
    count('menu_items', (q) => q.eq('is_active', true).eq('is_available', false)),
    count('categories'),
  ]) : [0, 0, 0];

  const Stat = ({ n, label }: { n: number | string; label: string }) => (
    <div className="rounded-3xl border-2 border-ink bg-paper p-6 shadow-[4px_4px_0_0_#111]">
      <p className="font-display text-6xl">{n}</p><p className="mt-1 text-sm font-semibold text-ink/60">{label}</p>
    </div>
  );

  return (
    <div className="space-y-8">
      <div><p className="eyebrow">Dashboard</p><h1 className="font-display mt-3 text-5xl sm:text-6xl">Welcome{profile.full_name ? `, ${profile.full_name}` : ''}</h1></div>
      {isAdmin ? (
        <div className="grid gap-5 sm:grid-cols-3">
          <Stat n={items} label="Meals on the website" /><Stat n={soldOut} label="Marked sold out" /><Stat n={cats} label="Categories" />
        </div>
      ) : <p className="text-ink/70">Orders will appear here once ordering is switched on.</p>}
      <div className="rounded-3xl border-2 border-dashed border-ink/30 p-6">
        <p className="font-display text-2xl">Orders</p>
        <p className="mt-1 text-sm text-ink/60">Live orders, payment receipts and order statuses arrive in the next build phases.</p>
      </div>
      {isAdmin && (
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/menu/new" className="btn btn-primary">Add a meal</Link>
          <Link href="/admin/menu" className="btn btn-outline">Manage menu</Link>
          <Link href="/admin/settings" className="btn btn-outline">Settings</Link>
        </div>
      )}
    </div>
  );
}
