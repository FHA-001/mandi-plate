import Image from 'next/image';
import Link from 'next/link';
import { UtensilsCrossed } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { deleteItem, setItemFlag } from '../../actions';
import { ConfirmButton } from '@/components/admin/SubmitButton';
import { formatNaira } from '@/lib/format';
import type { Category, MenuItem } from '@/types';

export const metadata = { title: 'Menu' };

function Flag({ id, field, on, label }: { id: string; field: string; on: boolean; label: string }) {
  return (
    <form action={setItemFlag}>
      <input type="hidden" name="id" value={id} /><input type="hidden" name="field" value={field} /><input type="hidden" name="value" value={String(!on)} />
      <button title={`Click to turn ${on ? 'off' : 'on'}`} className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-bold ${on ? 'bg-sun' : 'bg-paper text-ink/50'}`}>{label}</button>
    </form>
  );
}

export default async function MenuAdmin() {
  const { sb } = await requireAdmin();
  const [{ data: items }, { data: cats }] = await Promise.all([
    sb.from('menu_items').select('*').order('sort_order').order('name'),
    sb.from('categories').select('*').order('sort_order'),
  ]);
  const catName = new Map(((cats ?? []) as Category[]).map((c) => [c.id, c.name] as [string, string]));
  const list = (items ?? []) as MenuItem[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Menu</p><h1 className="font-display mt-3 text-5xl">Meals ({list.length})</h1></div>
        <Link href="/admin/menu/new" className="btn btn-primary">Add a meal</Link>
      </div>
      <div className="space-y-3">
        {list.map((it) => (
          <div key={it.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-ink/15 bg-paper p-3 pr-5">
            <div className="relative grid h-16 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-soft text-ink/25">
              {it.image_url ? <Image src={it.image_url} alt="" fill sizes="80px" className="object-cover" /> : <UtensilsCrossed size={22} />}
            </div>
            <div className="min-w-48 flex-1">
              <p className="font-bold">{it.name}</p>
              <p className="text-sm text-ink/60">{it.category_id ? catName.get(it.category_id) ?? '—' : 'No category'} · {it.option_groups.length ? 'from ' : ''}{formatNaira(it.price_kobo)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Flag id={it.id} field="is_available" on={it.is_available} label={it.is_available ? 'Available' : 'Sold out'} />
              <Flag id={it.id} field="is_featured" on={it.is_featured} label="Popular" />
              <Flag id={it.id} field="is_active" on={it.is_active} label={it.is_active ? 'Visible' : 'Hidden'} />
            </div>
            <div className="flex items-center gap-4">
              <Link href={`/admin/menu/${it.id}`} className="text-sm font-bold hover:underline">Edit</Link>
              <form action={deleteItem}><input type="hidden" name="id" value={it.id} />
                <ConfirmButton message={`Delete "${it.name}" permanently?`}>Delete</ConfirmButton></form>
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="rounded-3xl border-2 border-dashed border-ink/30 p-10 text-center"><p className="font-display text-3xl">No meals yet</p></div>}
      </div>
    </div>
  );
}
