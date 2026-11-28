import { requireAdmin } from '@/lib/auth';
import { ItemForm } from '@/components/admin/ItemForm';
import type { Category } from '@/types';

export const metadata = { title: 'Add a meal' };

export default async function NewItem() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from('categories').select('*').order('sort_order');
  return (
    <div className="max-w-3xl space-y-6">
      <div><p className="eyebrow">Menu</p><h1 className="font-display mt-3 text-5xl">Add a meal</h1></div>
      <div className="rounded-3xl border-2 border-ink bg-paper p-6"><ItemForm categories={(data ?? []) as Category[]} /></div>
    </div>
  );
}
