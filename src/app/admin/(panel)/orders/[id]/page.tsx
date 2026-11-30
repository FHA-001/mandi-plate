import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Phone } from 'lucide-react';
import { requireStaff } from '@/lib/auth';
import { confirmPayment, setOrderStatus } from '@/app/admin/order-actions';
import { RejectForm } from '@/components/admin/RejectForm';
import { ConfirmButton, SubmitButton } from '@/components/admin/SubmitButton';
import { ACTION_LABEL, NEXT_STATUS, PAY_LABEL, PAY_TONE, STATUS_LABEL, canAdvance, type OrderRow } from '@/lib/order-ui';
import { cx, formatNaira, telUrl } from '@/lib/format';
import { formatLagos } from '@/lib/pickup';

export const metadata = { title: 'Order' };
export const dynamic = 'force-dynamic';

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb } = await requireStaff();
  const { data } = await sb.from('orders').select('*, order_items(*)').eq('id', id).maybeSingle();
  if (!data) notFound();
  const o = data as OrderRow;

  let receiptUrl: string | null = null;
  if (o.receipt_path) {
    const { data: signed } = await sb.storage.from('receipts').createSignedUrl(o.receipt_path, 600); // link works for 10 minutes
    receiptUrl = signed?.signedUrl ?? null;
  }

  const closed = o.status === 'completed' || o.status === 'cancelled';
  const next = NEXT_STATUS[o.status].find((s) => s !== 'cancelled');
  const canCancel = NEXT_STATUS[o.status].includes('cancelled');
  const payable = o.payment_method === 'bank_transfer' && o.status !== 'cancelled' && ['receipt_submitted', 'awaiting_payment', 'rejected'].includes(o.payment_status);

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline"><ArrowLeft size={15} /> All orders</Link>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">Order</p><h1 className="font-display mt-3 text-5xl sm:text-6xl">{o.reference}</h1></div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full border-2 border-ink bg-ink px-4 py-1 text-sm font-bold text-sun">{STATUS_LABEL[o.status]}</span>
          <span className={cx('rounded-full border-2 px-4 py-1 text-sm font-bold', PAY_TONE[o.payment_status])}>{PAY_LABEL[o.payment_status]}</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section className="rounded-3xl border-2 border-ink bg-paper p-6">
            <h2 className="font-display text-3xl">Customer & pickup</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-ink/60">Name</dt><dd className="font-bold">{o.customer_name}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-ink/60">Phone</dt><dd>{o.pii_purged_at ? <span className="text-ink/50">Removed (privacy cleanup)</span> : <a href={telUrl(o.phone)} className="flex items-center gap-1 font-bold underline"><Phone size={13} />{o.phone}</a>}</dd></div>
              {o.email && <div className="flex justify-between gap-4"><dt className="text-ink/60">Email</dt><dd className="font-bold">{o.email}</dd></div>}
              <div className="flex justify-between gap-4"><dt className="text-ink/60">Pickup</dt><dd className="font-bold">{formatLagos(o.pickup_time)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-ink/60">Placed</dt><dd className="font-bold">{formatLagos(o.created_at)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-ink/60">Payment</dt><dd className="font-bold">{o.payment_method === 'bank_transfer' ? 'Bank transfer' : 'Pay on pickup'}</dd></div>
            </dl>
            {o.notes && <p className="mt-4 rounded-xl bg-sun/40 px-3 py-2 text-sm"><b>Customer note:</b> {o.notes}</p>}
          </section>

          <section className="rounded-3xl border-2 border-ink bg-paper p-6">
            <h2 className="font-display text-3xl">Items</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {o.order_items.map((it) => (
                <li key={it.id} className="flex justify-between gap-3">
                  <span><b>{it.quantity}×</b> {it.name_snapshot}{it.selected_options.length > 0 && <span className="block text-xs text-ink/60">{it.selected_options.map((x) => `${x.group}: ${x.option}`).join(' · ')}</span>}</span>
                  <span className="shrink-0 font-semibold">{formatNaira(it.line_total_kobo)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1 border-t-2 border-ink pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatNaira(o.subtotal_kobo)}</dd></div>
              {o.service_fee_kobo > 0 && <div className="flex justify-between"><dt>Service fee</dt><dd>{formatNaira(o.service_fee_kobo)}</dd></div>}
              <div className="flex justify-between text-lg font-bold"><dt>Total</dt><dd>{formatNaira(o.total_kobo)}</dd></div>
            </dl>
          </section>
        </div>

        <div className="space-y-6">
          {o.payment_method === 'bank_transfer' && (
            <section className="rounded-3xl border-2 border-ink bg-paper p-6">
              <h2 className="font-display text-3xl">Payment receipt</h2>
              {receiptUrl ? (
                <>
                  <a href={receiptUrl} target="_blank" rel="noopener noreferrer" className="mt-4 block overflow-hidden rounded-2xl border-2 border-ink bg-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={receiptUrl} alt="Customer payment receipt" className="max-h-[28rem] w-full object-contain" />
                  </a>
                  <p className="mt-2 text-xs text-ink/55">Uploaded {o.receipt_uploaded_at ? formatLagos(o.receipt_uploaded_at) : ''}. Tap the image to enlarge.</p>
                </>
              ) : <p className="mt-3 text-sm text-ink/60">{o.payment_status === 'expired' ? 'The order expired before a receipt was uploaded.' : 'No receipt uploaded yet.'}</p>}

              {o.payment_status === 'rejected' && o.payment_rejection_reason && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800"><b>Rejected:</b> {o.payment_rejection_reason}</p>}

              {payable && (
                <div className="mt-5 space-y-3">
                  <p className="rounded-xl bg-sun/40 px-3 py-2 text-sm font-semibold">Check your bank app first: confirm <b>{formatNaira(o.total_kobo)}</b> has arrived{o.payment_status === 'receipt_submitted' ? '' : ' (no receipt yet)'}.</p>
                  <div className="flex flex-wrap gap-3">
                    <form action={confirmPayment}><input type="hidden" name="id" value={o.id} />
                      <ConfirmButton message={`Confirm that ${formatNaira(o.total_kobo)} has been received in the bank account?`} className="btn btn-primary">Confirm payment received</ConfirmButton></form>
                    {o.payment_status === 'receipt_submitted' && <RejectForm id={o.id} />}
                  </div>
                </div>
              )}
              {o.payment_status === 'expired' && <p className="mt-3 text-sm text-ink/60">If the customer says they paid, check your bank, then ask them to place a new order or contact you on WhatsApp.</p>}
            </section>
          )}

          {!closed && (
            <section className="rounded-3xl border-2 border-ink bg-paper p-6">
              <h2 className="font-display text-3xl">Order status</h2>
              {next && !canAdvance(o) && <p className="mt-3 rounded-xl bg-soft px-3 py-2 text-sm">Confirm the payment first. Transfer orders are not started until the money is confirmed.</p>}
              <div className="mt-4 flex flex-wrap gap-3">
                {next && canAdvance(o) && (
                  <form action={setOrderStatus}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="to" value={next} />
                    <SubmitButton className="btn btn-dark" pendingText="Updating…">{ACTION_LABEL[next]}</SubmitButton></form>
                )}
                {canCancel && (
                  <form action={setOrderStatus}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="to" value="cancelled" />
                    <ConfirmButton message="Cancel this order? The customer will see it as cancelled." className="btn btn-outline !border-red-600 !text-red-700">Cancel order</ConfirmButton></form>
                )}
              </div>
              {o.payment_status === 'paid' && <p className="mt-3 text-xs text-ink/55">If you cancel a paid order, refund the customer yourself. The system does not move money.</p>}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
