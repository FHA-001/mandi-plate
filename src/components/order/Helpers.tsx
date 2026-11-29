'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useCart } from '@/components/cart/CartProvider';

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" aria-label={`Copy ${label}`}
      onClick={async () => { try { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1800); } catch { /* clipboard blocked */ } }}
      className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-xs font-bold transition hover:bg-sun">
      {done ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
    </button>
  );
}

/** Empties the cart once an order has been placed (the order page is reached with ?new=1). */
export function ClearCartOnMount() {
  const { clear, ready } = useCart();
  useEffect(() => { if (ready) clear(); }, [ready, clear]);
  return null;
}

/** Re-checks the order status every 20 seconds while the page is open. */
export function AutoRefresh({ seconds = 20 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => { const t = setInterval(() => router.refresh(), seconds * 1000); return () => clearInterval(t); }, [router, seconds]);
  return null;
}

export function Countdown({ expiresAt }: { expiresAt: string }) {
  const router = useRouter();
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const end = new Date(expiresAt).getTime();
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [expiresAt]);
  useEffect(() => { if (left === 0) router.refresh(); }, [left, router]);
  if (left === null) return null;
  const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
  return <span className="tabular-nums font-bold">{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</span>;
}
