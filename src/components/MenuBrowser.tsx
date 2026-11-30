'use client';
import { useEffect, useId, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search } from 'lucide-react';
import { DishCard } from './DishCard';
import dynamic from 'next/dynamic';
import { cx } from '@/lib/format';
import type { Category, MenuItem } from '@/types';

const ItemSheet = dynamic(() => import('./cart/ItemSheet').then((m) => m.ItemSheet), { ssr: false }); // loads on first tap

export function MenuBrowser({
  categories, items, limit, searchable = false, stickyChips = false,
}: {
  categories: Category[]; items: MenuItem[]; limit?: number; searchable?: boolean; stickyChips?: boolean;
}) {
  const uid = useId();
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

  const chips = [{ id: 'all', name: 'All' }, ...categories.map((c) => ({ id: c.id, name: c.name }))];

  return (
    <div>
      <div className={cx(stickyChips && 'glass-strong sticky top-20 z-30 -mx-2 rounded-3xl px-3 py-3')}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" aria-label="Menu categories" className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {chips.map((c) => {
              const on = active === c.id;
              return (
                <button
                  key={c.id} type="button" role="tab" aria-selected={on} onClick={() => setActive(c.id)}
                  className="relative shrink-0 rounded-full border-2 border-ink bg-paper px-5 py-2 text-sm font-semibold transition hover:bg-sun focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
                >
                  {on && (
                    <motion.span layoutId={`chip-${uid}`} transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute -inset-0.5 rounded-full bg-ink" />
                  )}
                  <span className={cx('relative', on && 'text-sun')}>{c.name}</span>
                </button>
              );
            })}
          </div>
          {searchable && (
            <label className="flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-2 sm:w-64">
              <Search size={16} className="text-ink/50" />
              <span className="sr-only">Search the menu</span>
              <input
                value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search meals"
                className="w-full bg-transparent text-sm placeholder:text-ink/40 focus:outline-none"
              />
            </label>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border-2 border-dashed border-ink/30 p-10 text-center">
          <p className="font-display text-3xl">Nothing here yet</p>
          <p className="mt-2 text-sm text-ink/60">Try another category or clear your search.</p>
        </div>
      ) : (
        <motion.div layout className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => (
              <motion.div key={item.id} layout
                initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.3 }}>
                <DishCard item={item} onSelect={setSelected} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {selected && <ItemSheet item={selected} onClose={() => setSelected(null)} />}

      {limit && items.length > limit && (
        <div className="mt-10 text-center">
          <Link href="/menu" className="btn btn-dark">View full menu <ArrowRight size={16} /></Link>
        </div>
      )}
    </div>
  );
}
