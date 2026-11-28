import { requireAdmin } from '@/lib/auth';
import { CategoryRow, NewCategoryForm } from '@/components/admin/CategoryForms';
import type { Category } from '@/types';

export const metadata = { title: 'Categories' };

export default async function CategoriesAdmin() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from('categories').select('*').order('sort_order').order('name');
  return (
    <div className="max-w-3xl space-y-6">
      <div><p className="eyebrow">Menu</p><h1 className="font-display mt-3 text-5xl">Categories</h1>
        <p className="mt-2 text-sm text-ink/60">Lower order numbers appear first on the website.</p></div>
      <NewCategoryForm />
      <div className="space-y-3">{((data ?? []) as Category[]).map((c) => <CategoryRow key={c.id} c={c} />)}</div>
    </div>
  );
}
