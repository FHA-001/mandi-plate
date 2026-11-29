'use client';
import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, UtensilsCrossed, X } from 'lucide-react';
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  const { unit, labels, valid } = useMemo(() => {
    let u = item.price_kobo; const l: string[] = []; let ok = item.is_available;
    for (const g of item.option_groups) {
      const chosen = picks[g.id] ?? [];
      if (g.required && chosen.length < 1) ok = false;
      for (const id of chosen) { const o = g.options.find((x) => x.id === id); if (o) { u += o.price_kobo; l.push(o.name); } }
    }
    return { unit: u, labels: l, valid: ok };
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
      <div className="relative flex max-h-[92svh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border-2 border-ink bg-paper sm:rounded-3xl">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-paper"><X size={18} /></button>
        <div className="overflow-y-auto">
          <div className="relative aspect-[16/10] bg-soft">
            {item.image_url
              ? <Image src={item.image_url} alt={item.name} fill sizes="512px" className="object-cover" />
              : <div className="grid h-full place-items-center text-ink/20"><UtensilsCrossed size={48} /></div>}
          </div>
          <div className="space-y-5 p-5">
            <div>
              <h2 className="font-display text-4xl">{item.name}</h2>
              {item.description && <p className="mt-2 text-sm text-ink/65">{item.description}</p>}
            </div>
            {item.option_groups.map((g) => (
              <fieldset key={g.id}>
                <legend className="flex w-full items-center justify-between text-sm font-bold">
                  {g.name}
                  <span className="rounded-full bg-sun px-2 py-0.5 text-[10px] uppercase tracking-wide">{g.required ? 'Required' : 'Optional'}{g.multiple ? ' · pick several' : ''}</span>
                </legend>
                <div className="mt-2 space-y-2">
                  {g.options.map((o) => {
                    const on = (picks[g.id] ?? []).includes(o.id);
                    return (
                      <button key={o.id} type="button" role={g.multiple ? 'checkbox' : 'radio'} aria-checked={on}
                        onClick={() => choose(g.id, o.id, g.multiple, g.required)}
                        className={cx('flex w-full items-center justify-between rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition', on ? 'border-ink bg-sun' : 'border-ink/20 hover:border-ink')}>
                        <span>{o.name}</span><span className="text-ink/70">{o.price_kobo > 0 ? `+${formatNaira(o.price_kobo)}` : ''}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3 border-t-2 border-ink p-4">
          <div className="flex items-center rounded-full border-2 border-ink">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="grid h-10 w-10 place-items-center"><Minus size={16} /></button>
            <span className="w-8 text-center font-bold" aria-live="polite">{qty}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity" className="grid h-10 w-10 place-items-center"><Plus size={16} /></button>
          </div>
          <button type="button" onClick={add} disabled={!valid} className="btn btn-primary flex-1 disabled:opacity-50">
            {item.is_available ? `Add to order · ${formatNaira(unit * qty)}` : 'Sold out'}
          </button>
        </div>
      </div>
    </div>
  );
}
