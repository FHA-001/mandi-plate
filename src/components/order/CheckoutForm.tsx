'use client';
import Link from 'next/link';
import { useActionState, useEffect, useMemo, useState } from 'react';
import { Landmark, Store } from 'lucide-react';
import { useCart } from '@/components/cart/CartProvider';
import { createOrder, quoteCart, type FormState } from '@/app/(site)/actions';
import { Notice, SubmitButton } from '@/components/admin/SubmitButton';
import { generateSlots, type SlotGroup } from '@/lib/pickup';
import { cx, formatNaira } from '@/lib/format';
import type { PublicSettings } from '@/types';

export function CheckoutForm({ s }: { s: PublicSettings }) {
  const { lines, ready, subtotal } = useCart();
  const [state, action] = useActionState<FormState, FormData>(createOrder, {});
  const [groups, setGroups] = useState<SlotGroup[] | null>(null);
  const [pickup, setPickup] = useState('');
  const [method, setMethod] = useState<'bank_transfer' | 'pay_on_pickup'>(s.bank_transfer_enabled ? 'bank_transfer' : 'pay_on_pickup');
  const [quote, setQuote] = useState<{ subtotal?: number; error?: string; loading: boolean }>({ loading: true });

  useEffect(() => {
    const g = generateSlots(s);
    setGroups(g);
    setPickup((cur) => cur || g[0]?.slots[0]?.iso || '');
  }, [s]);

  const payload = useMemo(() => lines.map((l) => ({ itemId: l.itemId, quantity: l.quantity, picks: l.picks })), [lines]);
  useEffect(() => {
    if (!ready) return;
    if (payload.length === 0) { setQuote({ loading: false }); return; }
    let live = true;
    setQuote((q) => ({ ...q, loading: true }));
    quoteCart(payload).then((r) => { if (live) setQuote(r.ok ? { subtotal: r.subtotal, loading: false } : { error: r.error, loading: false }); })
      .catch(() => { if (live) setQuote({ error: 'Could not check prices. Please try again.', loading: false }); });
    return () => { live = false; };
  }, [payload, ready]);

  if (!ready) return <div className="h-64 animate-pulse rounded-2xl bg-soft" />;
  if (lines.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-ink/30 p-10 text-center">
        <p className="font-display text-4xl">Your cart is empty</p>
        <Link href="/menu" className="btn btn-primary mt-6">Browse the menu</Link>
      </div>
    );
  }

  const sub = quote.subtotal ?? subtotal;
  const total = sub + s.service_fee_kobo;
  const noSlots = groups !== null && groups.length === 0;
  const blocked = !s.pickup_enabled || noSlots || !!quote.error || quote.loading;

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <input type="hidden" name="cart" value={JSON.stringify(payload)} />
      <div className="absolute -left-[9999px]" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      <div className="space-y-6">
        <Notice state={state} />
        {!s.pickup_enabled && <Notice state={{ error: 'We are not taking pickup orders right now.' }} />}
        {quote.error && <Notice state={{ error: quote.error }} />}

        <section className="rounded-2xl border-2 border-ink bg-paper p-6">
          <h2 className="font-display text-3xl">Your details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required autoComplete="name" enterKeyHint="next" className="input" /></div>
            <div><label className="label" htmlFor="phone">Phone number</label><input id="phone" name="phone" required type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" placeholder="0803 123 4567" className="input" /></div>
            <div><label className="label" htmlFor="email">Email <span className="font-normal normal-case text-ink/70">(optional)</span></label><input id="email" name="email" type="email" autoComplete="email" className="input" /></div>
          </div>
        </section>

        <section className="rounded-2xl border-2 border-ink bg-paper p-6">
          <h2 className="font-display text-3xl">Pickup time</h2>
          <p className="mt-1 text-sm text-ink/60">Collect from the restaurant. Times are inside our opening hours.</p>
          {groups === null ? <div className="mt-4 h-12 animate-pulse rounded-xl bg-soft" />
            : noSlots ? <p className="mt-4 rounded-xl border-2 border-red-500 bg-red-50 p-3 text-sm font-semibold text-red-700">No pickup times are available right now. Please check our opening hours or message us on WhatsApp.</p>
            : (
              <select name="pickup" value={pickup} onChange={(e) => setPickup(e.target.value)} className="input mt-4" aria-label="Pickup time">
                {groups.map((g) => (
                  <optgroup key={g.label} label={g.label}>
                    {g.slots.map((sl) => <option key={sl.iso} value={sl.iso}>{g.label}, {sl.label}</option>)}
                  </optgroup>
                ))}
              </select>
            )}
        </section>

        <section className="rounded-2xl border-2 border-ink bg-paper p-6">
          <h2 className="font-display text-3xl">How will you pay?</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {s.bank_transfer_enabled && (
              <label className={cx('cursor-pointer rounded-2xl border-2 p-4 transition focus-within:ring-2 focus-within:ring-ink focus-within:ring-offset-2', method === 'bank_transfer' ? 'border-ink bg-sun' : 'border-ink/20 hover:border-ink')}>
                <input type="radio" name="method" value="bank_transfer" checked={method === 'bank_transfer'} onChange={() => setMethod('bank_transfer')} className="sr-only" />
                <Landmark size={20} /><p className="mt-2 font-bold">Bank transfer</p>
                <p className="text-xs text-ink/70">Pay now, then upload your receipt. Held for a short time only.</p>
              </label>
            )}
            {s.pay_on_pickup_enabled && (
              <label className={cx('cursor-pointer rounded-2xl border-2 p-4 transition focus-within:ring-2 focus-within:ring-ink focus-within:ring-offset-2', method === 'pay_on_pickup' ? 'border-ink bg-sun' : 'border-ink/20 hover:border-ink')}>
                <input type="radio" name="method" value="pay_on_pickup" checked={method === 'pay_on_pickup'} onChange={() => setMethod('pay_on_pickup')} className="sr-only" />
                <Store size={20} /><p className="mt-2 font-bold">Pay on pickup</p>
                <p className="text-xs text-ink/70">Pay at the restaurant when you collect.</p>
              </label>
            )}
          </div>
        </section>

        <section className="rounded-2xl border-2 border-ink bg-paper p-6">
          <label className="font-display text-3xl" htmlFor="notes">Special instructions</label>
          <textarea id="notes" name="notes" rows={3} maxLength={500} placeholder="Allergies, spice level, anything we should know" className="input mt-4" />
        </section>
      </div>

      <aside className="h-fit rounded-2xl border-2 border-ink bg-soft p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-3xl">Order summary</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {lines.map((l) => (
            <li key={l.key} className="flex justify-between gap-3">
              <span><b>{l.quantity}×</b> {l.name}{l.optionLabels.length > 0 && <span className="block text-xs text-ink/60">{l.optionLabels.join(', ')}</span>}</span>
              <span className="shrink-0 font-semibold">{formatNaira(l.unit_kobo * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2 border-t-2 border-ink pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{formatNaira(sub)}</dd></div>
          {s.service_fee_kobo > 0 && <div className="flex justify-between"><dt>Service fee</dt><dd className="font-semibold">{formatNaira(s.service_fee_kobo)}</dd></div>}
          <div className="flex justify-between text-lg"><dt className="font-bold">Total</dt><dd className="font-bold">{formatNaira(total)}</dd></div>
        </dl>
        <div className="mt-5"><SubmitButton disabled={blocked} pendingText="Placing your order…" className="btn btn-primary w-full !py-4 text-base">{method === 'bank_transfer' ? 'Place order & pay' : 'Place order'}</SubmitButton></div>
        <p className="mt-3 text-center text-xs text-ink/70">Pickup only · No delivery</p>
        <p className="mt-2 text-center text-xs text-ink/70">By placing your order you agree to our <Link href="/terms" className="font-semibold underline">Terms</Link> and <Link href="/privacy" className="font-semibold underline">Privacy Policy</Link>.</p>
      </aside>
    </form>
  );
}
