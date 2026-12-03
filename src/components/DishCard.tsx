import { memo } from 'react';
import Image from 'next/image';
import { Plus } from 'lucide-react';
import { cx, formatNaira } from '@/lib/format';
import type { MenuItem } from '@/types';

/** One consistent layout for every dish: photo, name, short description, price, "Add". */
export const DishCard = memo(function DishCard({ item, onSelect }: { item: MenuItem; onSelect?: (item: MenuItem) => void }) {
  const soldOut = !item.is_available;
  // "From" only when a required choice changes the price (e.g. different sizes or meats).
  const hasVariants = item.option_groups?.some((g) => g.required && g.options.some((o) => o.price_kobo > 0));
  const price = `${hasVariants ? 'From ' : ''}${formatNaira(item.price_kobo)}`;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink/15 bg-paper transition-colors duration-200 hover:border-ink">
      {onSelect && !soldOut && (
        <button type="button" onClick={() => onSelect(item)} aria-label={`Choose ${item.name}, ${price}`}
          className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2" />
      )}
      <div className="relative aspect-[4/3] overflow-hidden bg-soft">
        {item.image_url ? (
          <Image
            src={item.image_url} alt={item.name} fill
            sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
            className={cx(
              'object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100',
              soldOut && 'grayscale',
            )}
          />
        ) : (
          // No photo yet: the brand logo, quietly, instead of a blank grey box.
          <div className="grid h-full w-full place-items-center">
            <Image src="/brand/logo.png" alt="" width={120} height={54} className="h-auto w-24 opacity-20 grayscale" />
          </div>
        )}
        {(item.is_featured && !soldOut) || soldOut ? (
          <span className="absolute left-3 top-3 rounded-full border border-ink bg-sun px-3 py-1 text-[11px] font-bold uppercase tracking-wide">
            {soldOut ? 'Sold out' : 'Featured'}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="font-display text-2xl leading-tight">{item.name}</h3>
        {item.description && <p className="mt-1.5 line-clamp-2 text-sm text-ink/70">{item.description}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <p className={cx('text-lg font-bold', soldOut && 'text-ink/50')}>{price}</p>
          {onSelect && !soldOut && (
            <span aria-hidden className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-sun px-4 py-1.5 text-sm font-bold transition-colors group-hover:bg-ink group-hover:text-sun">
              <Plus size={16} /> Add
            </span>
          )}
        </div>
      </div>
    </article>
  );
});
