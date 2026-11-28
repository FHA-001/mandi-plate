import type { Metadata } from 'next';
import { MenuBrowser } from '@/components/MenuBrowser';
import { getCategories, getMenuItems } from '@/lib/data';
import { SAMPLE_CATEGORIES, SAMPLE_ITEMS } from '@/lib/sample';

export const metadata: Metadata = {
  title: 'Menu',
  description: 'Browse the full Mandi Plate menu: Indian and Arabian dishes available for pickup in Abuja.',
};
export const revalidate = 30;

export default async function MenuPage() {
  const [cats, menu] = await Promise.all([getCategories(), getMenuItems()]);
  const useSample = menu.length === 0 && process.env.NODE_ENV !== 'production';
  const categories = useSample ? SAMPLE_CATEGORIES : cats;
  const items = useSample ? SAMPLE_ITEMS : menu;

  return (
    <section className="container-x pb-24 pt-32 sm:pt-40">
      <p className="eyebrow">Order for pickup</p>
      <h1 className="font-display mt-4 text-6xl sm:text-8xl">Our menu</h1>
      <p className="mt-4 max-w-xl text-ink/65">Browse our dishes. Ordering and checkout are coming in the next build phase.</p>
      {useSample && (
        <p className="mt-4 rounded-xl border-2 border-dashed border-ink/30 bg-sun/30 px-4 py-2 text-sm font-semibold">
          Development preview: showing sample meals.
        </p>
      )}
      <div className="mt-10">
        {items.length > 0 ? (
          <MenuBrowser categories={categories} items={items} searchable stickyChips />
        ) : (
          <div className="rounded-3xl border-2 border-dashed border-ink/30 p-10 text-center">
            <p className="font-display text-3xl">Our menu is coming soon</p>
          </div>
        )}
      </div>
    </section>
  );
}
