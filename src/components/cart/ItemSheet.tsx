'use client';
import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { useCart } from './CartProvider';
import { cx, formatNaira } from '@/lib/format';
import type { CartPicks, MenuItem } from '@/types';

/** Pop-up for choosing options + quantity before adding a meal to the cart. */
export function ItemSheet({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const cart = useCart();
  const [qty, setQty] = useState(1);
  const [picks, setPicks] = useState<CartPicks>(() => {
    const init: CartPicks = {};
    for (const g of item.option_groups) if (g.required && !g.multiple && g.options[0]) init[g.id] = [g.options[0].id];
    return init;
  });

  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    // Keyboard and screen-reader users: move focus into the pop-up, and give it back to the dish card on close.
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; before?.focus?.(); };
  }, [onClose]);

  const { unit, labels, valid, missing } = useMemo(() => {
    let u = item.price_kobo; const l: string[] = []; let ok = item.is_available; const miss: string[] = [];
    for (const g of item.option_groups) {
      const chosen = picks[g.id] ?? [];
      if (g.required && chosen.length < 1) { ok = false; miss.push(g.name); }
      for (const id of chosen) { const o = g.options.find((x) => x.id === id); if (o) { u += o.price_kobo; l.push(o.name); } }
    }
    return { unit: u, labels: l, valid: ok, missing: miss };
  }, [item, picks]);

  function choose(gid: string, oid: string, multiple: boolean, required: boolean) {
    setPicks((cur) => {
      const now = cur[gid] ?? [];
      let next: string[];
      if (multiple) next = now.includes(oid) ? now.filter((x) => x !== oid) : [...now, oid];
      else next = now[0] === oid && !required ? [] : [oid];
      return { ...cur, [gid]: next };
    });
  }

  function add() {
    if (!valid) return;
    const clean: CartPicks = {};
    for (const [g, v] of Object.entries(picks)) if (v.length) clean[g] = v;
    cart.add({ itemId: item.id, name: item.name, image_url: item.image_url, quantity: qty, unit_kobo: unit, picks: clean, optionLabels: labels });
    onClose();
    cart.setOpen(true);
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={item.name}>
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/50" />
      <div ref={panel} tabIndex={-1} className="relative flex max-h-[92svh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border-2 border-ink bg-paper focus:outline-none sm:rounded-2xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-paper"><X size={18} aria-hidden /></button>
        <div className="overflow-y-auto">
          <div className="relative aspect-[16/10] bg-soft">
            {item.image_url
              ? <Image src={item.image_url} alt={item.name} fill sizes="512px" className="object-cover" />
              : <div className="grid h-full place-items-center"><Image src="/brand/logo.png" alt="" width={140} height={63} className="h-auto w-28 opacity-20 grayscale" /></div>}
          </div>
          <div className="space-y-5 p-5">
            <div>
              <h2 className="font-display text-4xl">{item.name}</h2>
              {item.description && <p className="mt-2 text-sm text-ink/65">{item.description}</p>}
            </div>
            {item.option_groups.map((g) => (
              <fieldset key={g.id}>
                <legend className="flex w-full items-center justify-between gap-2 text-sm font-bold">
                  {g.name}
                  <span className="rounded-full bg-sun px-2 py-0.5 text-[10px] uppercase tracking-wide">{g.required ? 'Required' : 'Optional'}{g.multiple ? ' · pick several' : ''}</span>
                </legend>
                <div className="mt-2 space-y-2" role={g.multiple ? 'group' : 'radiogroup'} aria-label={g.name}>
                  {g.options.map((o) => {
                    const on = (picks[g.id] ?? []).includes(o.id);
                    return (
                      <button key={o.id} type="button" role={g.multiple ? 'checkbox' : 'radio'} aria-checked={on}
                        onClick={() => choose(g.id, o.id, g.multiple, g.required)}
                        className={cx('flex min-h-[48px] w-full items-center justify-between rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2', on ? 'border-ink bg-sun' : 'border-ink/20 hover:border-ink')}>
                        <span>{o.name}</span><span className="text-ink/75">{o.price_kobo > 0 ? `+${formatNaira(o.price_kobo)}` : ''}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        </div>
        {item.is_available && missing.length > 0 && (
          <p className="border-t border-ink/15 bg-sun/30 px-4 py-2 text-xs font-semibold" role="status">Please choose: {missing.join(', ')}</p>
        )}
        <div className="flex items-center gap-3 border-t-2 border-ink p-4">
          <div className="flex items-center rounded-full border-2 border-ink">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="grid h-11 w-11 place-items-center"><Minus size={16} aria-hidden /></button>
            <span className="w-8 text-center font-bold" aria-live="polite">{qty}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity" className="grid h-11 w-11 place-items-center"><Plus size={16} aria-hidden /></button>
          </div>
          <button type="button" onClick={add} disabled={!valid} className="btn btn-primary flex-1 disabled:opacity-50">
            {item.is_available ? `Add to order · ${formatNaira(unit * qty)}` : 'Sold out'}
          </button>
        </div>
      </div>
    </div>
  );
}
