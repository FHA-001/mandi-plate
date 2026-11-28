import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { ItemForm } from '@/components/admin/ItemForm';
import type { Category, MenuItem } from '@/types';

export const metadata = { title: 'Edit meal' };

export default async function EditItem({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb } = await requireAdmin();
  const [{ data: item }, { data: cats }] = await Promise.all([
    sb.from('menu_items').select('*').eq('id', id).maybeSingle(),
    sb.from('categories').select('*').order('sort_order'),
  ]);
  if (!item) notFound();
  return (
    <div className="max-w-3xl space-y-6">
      <div><p className="eyebrow">Menu</p><h1 className="font-display mt-3 text-5xl">Edit meal</h1></div>
      <div className="rounded-3xl border-2 border-ink bg-paper p-6"><ItemForm categories={(cats ?? []) as Category[]} item={item as MenuItem} /></div>
    </div>
  );
}
