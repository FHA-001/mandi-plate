import Link from 'next/link';
import { after } from 'next/server';
import { notFound } from 'next/navigation';
import { CheckCircle2, Clock, MessageCircle, XCircle } from 'lucide-react';
import { createAdminClient } from '@/lib/supabase/admin';
import { REF_RE } from '@/lib/orders';
import { getSettings } from '@/lib/data';
import { formatLagos } from '@/lib/pickup';
import { formatNaira, whatsappUrl, cx } from '@/lib/format';
import { AutoRefresh, ClearCartOnMount, Countdown } from '@/components/order/Helpers';
import type { OrderStatus, PaymentStatus } from '@/types';

export const metadata = { title: 'Your order', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: 'pending', label: 'Received' }, { key: 'confirmed', label: 'Confirmed' }, { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready for pickup' }, { key: 'completed', label: 'Collected' },
];

type Opt = { group: string; option: string; price_kobo: number };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ new?: string; receipt?: string }> }) {
  const { ref: raw } = await params;
  const sp = await searchParams;
  const ref = raw.toUpperCase();
  if (!REF_RE.test(ref)) notFound();

  const sb = createAdminClient();
  after(async () => { await sb.rpc('expire_unpaid_orders'); }); // tidy up AFTER the page is sent
  // Order and its items in ONE query, fetched together with the settings.
  const [{ data: o }, settings] = await Promise.all([
    sb.from('orders').select('*, order_items(*)').eq('reference', ref).maybeSingle(),
    getSettings(),
  ]);
  if (!o) notFound();
  const items = o.order_items as { id: string; quantity: number; name_snapshot: string; line_total_kobo: number; selected_options: Opt[] }[];

  const status = o.status as OrderStatus;
  const pay = o.payment_status as PaymentStatus;
  const cancelled = status === 'cancelled';
  const idx = STEPS.findIndex((s) => s.key === status);
  const phone = (o.phone as string).replace(/^(\d{4})\d{3}(\d{4})$/, '$1•••$2');
  const wa = whatsappUrl(settings.whatsapp, `Hello, my order reference is ${ref}.`);
  const needsPayment = pay === 'awaiting_payment' || pay === 'rejected';

  const payInfo: Record<PaymentStatus, { tone: 'wait' | 'ok' | 'bad'; title: string; text: string }> = {
    awaiting_payment: { tone: 'wait', title: 'Waiting for your payment', text: 'Pay by bank transfer and upload your receipt to confirm your order.' },
    receipt_submitted: { tone: 'wait', title: 'Receipt received', text: 'We are checking your transfer. This page updates automatically.' },
    paid: { tone: 'ok', title: 'Payment confirmed', text: 'Thank you! Your payment has been confirmed.' },
    rejected: { tone: 'bad', title: 'We could not confirm your receipt', text: o.payment_rejection_reason ? `Reason: ${o.payment_rejection_reason}. Please upload a clear receipt again.` : 'Please upload a clear receipt again.' },
    pay_on_pickup: { tone: 'wait', title: 'Pay when you collect', text: 'Please pay at the restaurant when you pick up your order.' },
    expired: { tone: 'bad', title: 'Order expired', text: 'We did not receive payment in time, so this order was cancelled. If you already paid, message us on WhatsApp with your reference.' },
  };
  const pi = payInfo[pay];
  const Icon = pi.tone === 'ok' ? CheckCircle2 : pi.tone === 'bad' ? XCircle : Clock;

  return (
    <section className="container-x pb-28 pt-32 sm:pt-40">
      {sp.new && <ClearCartOnMount />}
      {!cancelled && status !== 'completed' && <AutoRefresh />}

      <p className="eyebrow">Order reference</p>
      <h1 className="font-display mt-4 break-all text-5xl sm:text-7xl">{ref}</h1>
      <p className="mt-2 text-sm text-ink/60">Keep this reference. You will need it if you contact us.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className={cx('rounded-3xl border-2 p-6', pi.tone === 'ok' ? 'border-emerald-600 bg-emerald-50' : pi.tone === 'bad' ? 'border-red-500 bg-red-50' : 'border-ink bg-sun/40')}>
            <div className="flex items-start gap-3">
              <Icon className="mt-1 shrink-0" size={24} />
              <div>
                <h2 className="font-display text-3xl">{pi.title}</h2>
                <p className="mt-1 text-sm">{pi.text}</p>
                {pay === 'awaiting_payment' && o.expires_at && <p className="mt-2 text-sm">Time left to pay: <Countdown expiresAt={o.expires_at} /></p>}
                {needsPayment && !cancelled && <Link href={`/order/${ref}/pay`} className="btn btn-primary mt-4">{pay === 'rejected' ? 'Upload a new receipt' : 'Pay now'}</Link>}
              </div>
            </div>
          </div>

          <div className="rounded-3xl border-2 border-ink bg-paper p-6">
            <h2 className="font-display text-3xl">Order progress</h2>
            {cancelled ? <p className="mt-3 font-bold text-red-600">This order was cancelled.</p> : (
              <ol className="mt-5 space-y-4">
                {STEPS.map((s, i) => (
                  <li key={s.key} className="flex items-center gap-3">
                    <span className={cx('grid h-8 w-8 place-items-center rounded-full border-2 border-ink text-sm font-bold', i <= idx ? 'bg-ink text-sun' : 'bg-paper text-ink/40')}>{i + 1}</span>
                    <span className={cx('font-semibold', i === idx ? 'text-ink' : i < idx ? 'text-ink/70' : 'text-ink/40')}>{s.label}{i === idx && ' · now'}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="rounded-3xl border-2 border-ink bg-paper p-6">
            <h2 className="font-display text-3xl">Pickup</h2>
            <p className="mt-2 font-bold">{formatLagos(o.pickup_time)}</p>
            {settings.address && <p className="mt-1 text-sm text-ink/70">{settings.address}</p>}
            <p className="mt-3 text-sm text-ink/60">Name: {o.customer_name} · Phone: {phone}</p>
            {o.notes && <p className="mt-2 text-sm text-ink/70">Note: {o.notes}</p>}
          </div>
        </div>

        <aside className="h-fit rounded-3xl border-2 border-ink bg-soft p-6">
          <h2 className="font-display text-3xl">Your items</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {items.map((it) => (
              <li key={it.id} className="flex justify-between gap-3">
                <span><b>{it.quantity}×</b> {it.name_snapshot}
                  {it.selected_options.length > 0 && <span className="block text-xs text-ink/60">{it.selected_options.map((x) => x.option).join(', ')}</span>}</span>
                <span className="shrink-0 font-semibold">{formatNaira(it.line_total_kobo)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t-2 border-ink pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{formatNaira(o.subtotal_kobo)}</dd></div>
            {o.service_fee_kobo > 0 && <div className="flex justify-between"><dt>Service fee</dt><dd className="font-semibold">{formatNaira(o.service_fee_kobo)}</dd></div>}
            <div className="flex justify-between text-lg"><dt className="font-bold">Total</dt><dd className="font-bold">{formatNaira(o.total_kobo)}</dd></div>
          </dl>
          {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-6 w-full"><MessageCircle size={16} /> Need help? WhatsApp us</a>}
        </aside>
      </div>
    </section>
  );
}
