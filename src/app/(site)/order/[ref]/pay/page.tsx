import { notFound, redirect } from 'next/navigation';
import { after } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { REF_RE } from '@/lib/orders';
import { formatNaira } from '@/lib/format';
import { ClearCartOnMount, CopyButton, Countdown } from '@/components/order/Helpers';
import { ReceiptForm } from '@/components/order/ReceiptForm';

export const metadata = { title: 'Pay for your order', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function PayPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ new?: string }> }) {
  const { ref: raw } = await params;
  const sp = await searchParams;
  const ref = raw.toUpperCase();
  if (!REF_RE.test(ref)) notFound();

  const sb = createAdminClient();
  after(async () => { await sb.rpc('expire_unpaid_orders'); });
  // Order and bank details fetched at the same time (bank details are only used below if the order is still payable).
  const [{ data: o }, { data: s }] = await Promise.all([
    sb.from('orders').select('id,reference,total_kobo,status,payment_method,payment_status,expires_at,payment_rejection_reason').eq('reference', ref).maybeSingle(),
    sb.from('settings').select('bank_name,bank_account_name,bank_account_number').eq('id', 1).single(),
  ]);
  if (!o) notFound();
  if (o.payment_method !== 'bank_transfer' || o.status === 'cancelled' || (o.payment_status !== 'awaiting_payment' && o.payment_status !== 'rejected')) redirect(`/order/${ref}`);

  const ready = !!(s?.bank_name && s?.bank_account_name && s?.bank_account_number);

  return (
    <section className="container-x pb-28 pt-32 sm:pt-40">
      {sp.new && <ClearCartOnMount />}
      <p className="eyebrow">Step 2 of 2 · Pay</p>
      <h1 className="font-display mt-4 text-5xl sm:text-7xl">Pay by bank transfer</h1>
      {o.expires_at && (
        <p className="mt-3 inline-block rounded-full border-2 border-ink bg-sun px-4 py-1.5 text-sm font-bold">
          Pay and upload your receipt within <Countdown expiresAt={o.expires_at} /> or your order will be cancelled
        </p>
      )}
      {o.payment_status === 'rejected' && <p className="mt-4 rounded-xl border-2 border-red-500 bg-red-50 p-3 text-sm font-semibold text-red-700">We could not confirm your last receipt{o.payment_rejection_reason ? `: ${o.payment_rejection_reason}` : ''}. Please upload a clear receipt.</p>}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-3xl border-2 border-ink bg-paper p-6">
          <h2 className="font-display text-3xl">1. Send this exact amount</h2>
          <p className="font-display text-5xl sm:text-6xl">{formatNaira(o.total_kobo)}</p>
          {ready ? (
            <dl className="space-y-3 text-sm">
              {[['Bank', s!.bank_name], ['Account name', s!.bank_account_name], ['Account number', s!.bank_account_number]].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-3 rounded-xl bg-soft p-3">
                  <div className="min-w-0"><dt className="text-xs font-bold uppercase tracking-wider text-ink/60">{k}</dt><dd className="mt-0.5 break-words text-lg font-bold">{v}</dd></div>
                  <CopyButton value={String(v)} label={k} />
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 rounded-xl bg-sun/50 p-3">
                <div className="min-w-0"><dt className="text-xs font-bold uppercase tracking-wider text-ink/60">Put this in the transfer narration</dt><dd className="mt-0.5 break-all text-lg font-bold">{ref}</dd></div>
                <CopyButton value={ref} label="order reference" />
              </div>
            </dl>
          ) : <p className="rounded-xl border-2 border-red-500 bg-red-50 p-3 text-sm font-semibold text-red-700">Our bank details are not available right now. Please message us on WhatsApp with your order reference {ref}.</p>}
        </div>

        <div className="space-y-4 rounded-3xl border-2 border-ink bg-paper p-6">
          <h2 className="font-display text-3xl">2. Upload your receipt</h2>
          <p className="text-sm text-ink/65">After paying in your banking app, take a screenshot of the receipt and upload it here, then tap <b>I&apos;ve paid</b>.</p>
          <ReceiptForm reference={ref} />
        </div>
      </div>
    </section>
  );
}
