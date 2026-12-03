'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import { DishCard } from './DishCard';
import dynamic from 'next/dynamic';
import { CATEGORY_HINTS } from '@/config/content';
import { cx } from '@/lib/format';
import type { Category, MenuItem } from '@/types';

const ItemSheet = dynamic(() => import('./cart/ItemSheet').then((m) => m.ItemSheet), { ssr: false }); // loads on first tap

export function MenuBrowser({
  categories, items, limit, searchable = false, stickyChips = false,
}: {
  categories: Category[]; items: MenuItem[]; limit?: number; searchable?: boolean; stickyChips?: boolean;
}) {
  const [active, setActive] = useState<string>('all');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<MenuItem | null>(null);
  useEffect(() => { const t = setTimeout(() => { void import('./cart/ItemSheet'); }, 2000); return () => clearTimeout(t); }, []); // preload quietly

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = items.filter((i) =>
      (active === 'all' || i.category_id === active) &&
      (!term || i.name.toLowerCase().includes(term) || (i.description ?? '').toLowerCase().includes(term)),
    );
    return limit ? list.slice(0, limit) : list;
  }, [items, active, q, limit]);

  const chips = [{ id: 'all', name: 'All', hint: '' }, ...categories.map((c) => ({ id: c.id, name: c.name, hint: CATEGORY_HINTS[c.slug] ?? '' }))];
  const filtering = active !== 'all' || q.trim() !== '';
  const clear = () => { setActive('all'); setQ(''); };

  return (
    <div>
      {/* The filter bar is the only frosted-glass element on the menu page. */}
      <div className={cx(stickyChips && 'glass-strong sticky top-20 z-30 -mx-2 rounded-2xl px-3 py-3')}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="group" aria-label="Menu categories" className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {chips.map((c) => {
              const on = active === c.id;
              return (
                <button
                  key={c.id} type="button" aria-pressed={on} onClick={() => setActive(c.id)}
                  className={cx(
                    'chip shrink-0 rounded-full border-2 border-ink px-5 py-2 text-left text-sm font-semibold leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2',
                    on ? 'bg-ink text-sun' : 'bg-paper hover:bg-sun',
                  )}
                >
                  {c.name}
                  {c.hint && <span className="block text-[11px] font-medium opacity-75">{c.hint}</span>}
                </button>
              );
            })}
          </div>
          {searchable && (
            <label className="flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 focus-within:ring-2 focus-within:ring-ink focus-within:ring-offset-2 sm:w-64">
              <Search size={16} className="text-ink/60" aria-hidden />
              <span className="sr-only">Search the menu</span>
              <input
                type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search meals" enterKeyHint="search"
                className="w-full bg-transparent text-sm placeholder:text-ink/55 focus:outline-none"
              />
            </label>
          )}
        </div>
      </div>

      <p className={cx('mt-4 text-sm text-ink/70', !filtering && 'sr-only')} role="status" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'dish' : 'dishes'}
        {filtering && <> · <button type="button" onClick={clear} className="font-semibold underline">Clear filters</button></>}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-ink/30 p-10 text-center">
          <p className="font-display text-3xl">Nothing here yet</p>
          <p className="mt-2 text-sm text-ink/70">Try another category or clear your search.</p>
          <button type="button" onClick={clear} className="btn btn-outline mt-5">Show all dishes</button>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {filtered.map((item) => <DishCard key={item.id} item={item} onSelect={setSelected} />)}
        </div>
      )}

      {selected && <ItemSheet item={selected} onClose={() => setSelected(null)} />}

      {limit && items.length > limit && (
        <div className="mt-10 text-center">
          <Link href="/menu" className="btn btn-dark">View full menu <ArrowRight size={16} aria-hidden /></Link>
        </div>
      )}
    </div>
  );
}
