'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from './CartProvider';
import { formatNaira } from '@/lib/format';

export function CartDrawer() {
  const { lines, count, subtotal, isOpen, setOpen, setQty, remove } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [isOpen, setOpen]);

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Your cart">
      <button type="button" aria-label="Close cart" onClick={() => setOpen(false)} className="absolute inset-0 bg-ink/50" />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l-2 border-ink bg-paper">
        <div className="stripes h-2" />
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="font-display text-4xl">Your order{count > 0 && <span className="ml-2 text-2xl text-ink/50">({count})</span>}</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink"><X size={18} /></button>
        </div>

        {lines.length === 0 ? (
          <div className="grid flex-1 place-items-center px-8 text-center">
            <div>
              <ShoppingBag className="mx-auto text-ink/25" size={44} />
              <p className="font-display mt-4 text-3xl">Your cart is empty</p>
              <p className="mt-2 text-sm text-ink/60">Pick something delicious from the menu.</p>
              <Link href="/menu" onClick={() => setOpen(false)} className="btn btn-primary mt-6">Browse the menu</Link>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-3 overflow-y-auto px-5 pb-4">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-3 rounded-2xl border border-ink/15 p-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-soft">
                    {l.image_url && <Image src={l.image_url} alt="" fill sizes="64px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold leading-tight">{l.name}</p>
                      <button type="button" onClick={() => remove(l.key)} aria-label={`Remove ${l.name}`} className="text-ink/40 hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                    {l.optionLabels.length > 0 && <p className="mt-0.5 text-xs text-ink/60">{l.optionLabels.join(', ')}</p>}
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border-2 border-ink">
                        <button type="button" onClick={() => setQty(l.key, l.quantity - 1)} aria-label="Decrease quantity" className="grid h-8 w-8 place-items-center"><Minus size={14} /></button>
                        <span className="w-6 text-center text-sm font-bold" aria-live="polite">{l.quantity}</span>
                        <button type="button" onClick={() => setQty(l.key, l.quantity + 1)} aria-label="Increase quantity" className="grid h-8 w-8 place-items-center"><Plus size={14} /></button>
                      </div>
                      <p className="font-bold">{formatNaira(l.unit_kobo * l.quantity)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t-2 border-ink p-5">
              <div className="flex items-center justify-between text-lg"><span className="font-semibold">Subtotal</span><span className="font-bold">{formatNaira(subtotal)}</span></div>
              <p className="mt-1 text-xs text-ink/55">Pickup only. Final total is confirmed at checkout.</p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn btn-primary mt-4 w-full !py-4 text-base">Checkout</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
