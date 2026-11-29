'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, BellOff, Phone, Radio } from 'lucide-react';
import { createBrowserSupabase } from '@/lib/supabase/browser';
import { setOrderStatus } from '@/app/admin/order-actions';
import { ACTION_LABEL, NEXT_STATUS, PAY_LABEL, PAY_TONE, STATUS_LABEL, canAdvance, needsAttention, type OrderRow } from '@/lib/order-ui';
import { cx, formatNaira, telUrl } from '@/lib/format';
import { formatLagos } from '@/lib/pickup';

type Filter = 'attention' | 'awaiting' | 'kitchen' | 'done' | 'all';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'attention', label: 'Needs attention' }, { key: 'kitchen', label: 'In kitchen' }, { key: 'awaiting', label: 'Awaiting payment' },
  { key: 'done', label: 'Finished' }, { key: 'all', label: 'All' },
];
const inFilter = (o: OrderRow, f: Filter) =>
  f === 'all' ? true
  : f === 'attention' ? needsAttention(o)
  : f === 'kitchen' ? ['confirmed', 'preparing', 'ready'].includes(o.status)
  : f === 'awaiting' ? o.status !== 'cancelled' && (o.payment_status === 'awaiting_payment' || o.payment_status === 'rejected')
  : o.status === 'completed' || o.status === 'cancelled';

export function OrdersBoard({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>('attention');
  const [sound, setSound] = useState(false);
  const [live, setLive] = useState(false);
  const soundRef = useRef(false);
  const ctx = useRef<AudioContext | null>(null);

  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.key, orders.filter((o) => inFilter(o, f.key)).length])) as Record<Filter, number>, [orders]);
  const shown = useMemo(() => orders.filter((o) => inFilter(o, filter)), [orders, filter]);

  function audio() {
    if (!ctx.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx.current = new AC();
    }
    if (ctx.current.state === 'suspended') void ctx.current.resume();
    return ctx.current;
  }
  function beep() {
    try {
      const c = audio();
      [0, 0.22, 0.44].forEach((t, i) => {
        const o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t;
        o.type = 'sine'; o.frequency.value = i === 2 ? 1040 : 880; o.connect(g); g.connect(c.destination);
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.4, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.18);
        o.start(s); o.stop(s + 0.2);
      });
      navigator.vibrate?.(200);
    } catch { /* audio not available */ }
  }

  useEffect(() => {
    const on = localStorage.getItem('mp-sound') === '1';
    setSound(on); soundRef.current = on;
    const unlock = () => { if (soundRef.current) audio(); };
    window.addEventListener('pointerdown', unlock);
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  // Live updates: new orders and uploaded receipts appear without refreshing.
  useEffect(() => {
    const sb = createBrowserSupabase();
    const ch = sb.channel('orders-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
        const n = payload.new as { payment_status?: string };
        if (soundRef.current && (payload.eventType === 'INSERT' || (payload.eventType === 'UPDATE' && n.payment_status === 'receipt_submitted'))) beep();
        router.refresh();
      })
      .subscribe((s) => setLive(s === 'SUBSCRIBED'));
    const poll = setInterval(() => router.refresh(), 60_000); // safety net if the connection drops
    return () => { clearInterval(poll); void sb.removeChannel(ch); };
  }, [router]);

  useEffect(() => {
    const n = counts.attention;
    document.title = n > 0 ? `(${n}) Orders | Admin` : 'Orders | Admin';
  }, [counts.attention]);

  function toggleSound() {
    const next = !sound; setSound(next); soundRef.current = next;
    localStorage.setItem('mp-sound', next ? '1' : '0');
    if (next) beep();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Order filters">
          {FILTERS.map((f) => (
            <button key={f.key} role="tab" aria-selected={filter === f.key} onClick={() => setFilter(f.key)}
              className={cx('rounded-full border-2 border-ink px-4 py-1.5 text-sm font-bold transition', filter === f.key ? 'bg-ink text-sun' : 'bg-paper hover:bg-sun')}>
              {f.label} <span className={cx('ml-1 rounded-full px-1.5 text-xs', filter === f.key ? 'bg-sun text-ink' : 'bg-soft')}>{counts[f.key]}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-sm font-semibold">
          <span className={cx('flex items-center gap-1.5', live ? 'text-emerald-700' : 'text-red-600')}><Radio size={14} className={live ? 'animate-pulse' : ''} />{live ? 'Live' : 'Reconnecting…'}</span>
          <button type="button" onClick={toggleSound} className="btn btn-outline !py-1.5" aria-pressed={sound}>
            {sound ? <><Bell size={15} /> Sound on</> : <><BellOff size={15} /> Sound off</>}
          </button>
        </div>
      </div>
      {!sound && <p className="rounded-xl border-2 border-dashed border-ink/30 bg-paper px-4 py-2 text-sm">Turn <b>Sound on</b> and keep this page open to hear an alert when an order or a receipt arrives.</p>}

      {shown.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-ink/30 bg-paper p-12 text-center"><p className="font-display text-3xl">Nothing here right now</p></div>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {shown.map((o) => <OrderCard key={o.id} o={o} />)}
        </ul>
      )}
    </div>
  );
}

function OrderCard({ o }: { o: OrderRow }) {
  const attention = needsAttention(o);
  const next = NEXT_STATUS[o.status].find((s) => s !== 'cancelled');
  const showNext = next && canAdvance(o) && !(o.payment_status === 'receipt_submitted');
  return (
    <li className={cx('rounded-3xl border-2 bg-paper p-5', attention ? 'border-ink shadow-[5px_5px_0_0_#FCF000,5px_5px_0_2px_#111]' : 'border-ink/20')}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-display text-3xl leading-none">{o.reference}</p>
          <p className="mt-1 text-xs text-ink/55">Placed {formatLagos(o.created_at)}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full border-2 border-ink bg-ink px-3 py-0.5 text-xs font-bold text-sun">{STATUS_LABEL[o.status]}</span>
          <span className={cx('rounded-full border-2 px-3 py-0.5 text-xs font-bold', PAY_TONE[o.payment_status])}>{PAY_LABEL[o.payment_status]}</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="font-bold">{o.customer_name}</span>
        {o.pii_purged_at ? <span className="text-ink/50">Details removed</span> : <a href={telUrl(o.phone)} className="flex items-center gap-1 font-semibold underline"><Phone size={13} />{o.phone}</a>}
        <span>Pickup: <b>{formatLagos(o.pickup_time)}</b></span>
      </div>

      <ul className="mt-3 space-y-1 rounded-2xl bg-soft p-3 text-sm">
        {o.order_items.map((it) => (
          <li key={it.id}><b>{it.quantity}×</b> {it.name_snapshot}{it.selected_options.length > 0 && <span className="text-ink/60"> ({it.selected_options.map((x) => x.option).join(', ')})</span>}</li>
        ))}
      </ul>
      {o.notes && <p className="mt-2 rounded-xl bg-sun/40 px-3 py-2 text-sm"><b>Note:</b> {o.notes}</p>}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xl font-bold">{formatNaira(o.total_kobo)}</p>
        <div className="flex flex-wrap items-center gap-2">
          {o.payment_status === 'receipt_submitted' && o.status !== 'cancelled' && <Link href={`/admin/orders/${o.id}`} className="btn btn-primary !py-2">Review receipt</Link>}
          {showNext && next && (
            <form action={setOrderStatus}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="to" value={next} />
              <button className="btn btn-dark !py-2">{ACTION_LABEL[next]}</button></form>
          )}
          <Link href={`/admin/orders/${o.id}`} className="text-sm font-bold underline">Open</Link>
        </div>
      </div>
    </li>
  );
}
