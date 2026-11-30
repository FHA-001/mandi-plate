import { memo } from 'react';
import Image from 'next/image';
import { Plus, UtensilsCrossed } from 'lucide-react';
import { cx, formatNaira } from '@/lib/format';
import type { MenuItem } from '@/types';

export const DishCard = memo(function DishCard({ item, onSelect }: { item: MenuItem; onSelect?: (item: MenuItem) => void }) {
  const soldOut = !item.is_available;
  const hasVariants = item.option_groups?.some((g) => g.required && g.options.some((o) => o.price_kobo > 0));
  return (
    <article className="group relative h-full overflow-hidden rounded-3xl border border-ink/10 bg-paper transition duration-300 hover:-translate-y-1 hover:border-ink hover:shadow-[5px_5px_0_0_#111]">
      {onSelect && !soldOut && (
        <button type="button" onClick={() => onSelect(item)} aria-label={`Choose ${item.name}`}
          className="absolute inset-0 z-10 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2" />
      )}
      <div className="relative aspect-[4/3] overflow-hidden bg-soft">
        {item.image_url ? (
          <Image
            src={item.image_url} alt={item.name} fill
            sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
            className={cx(
              'object-cover transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100',
              soldOut && 'grayscale',
            )}
          />
        ) : (
          <div className="grid h-full w-full place-items-center text-ink/20"><UtensilsCrossed size={40} /></div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          {item.is_featured && !soldOut && (
            <span className="rounded-full border border-ink bg-sun px-3 py-1 text-[11px] font-bold uppercase tracking-wide">Popular</span>
          )}
          {soldOut && <span className="rounded-full border border-ink bg-paper px-3 py-1 text-[11px] font-bold uppercase tracking-wide">Sold out</span>}
        </div>
        <p className="absolute bottom-3 right-3 rounded-full bg-ink px-3 py-1 text-sm font-bold text-sun">{hasVariants ? 'From ' : ''}{formatNaira(item.price_kobo)}</p>
      </div>
      <div className="flex items-start justify-between gap-3 p-5">
        <div>
          <h3 className="font-display text-2xl leading-tight">{item.name}</h3>
          {item.description && <p className="mt-2 line-clamp-2 text-sm text-ink/60">{item.description}</p>}
        </div>
        {onSelect && !soldOut && (
          <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun transition group-hover:bg-ink group-hover:text-sun"><Plus size={18} /></span>
        )}
      </div>
    </article>
  );
});
