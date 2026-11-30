'use client';
import dynamic from 'next/dynamic';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartLine, CartPicks } from '@/types';

type Ctx = {
  lines: CartLine[]; count: number; subtotal: number; ready: boolean;
  isOpen: boolean; setOpen: (v: boolean) => void;
  add: (l: Omit<CartLine, 'key'>) => void; setQty: (key: string, q: number) => void; remove: (key: string) => void; clear: () => void;
};
const CartCtx = createContext<Ctx | null>(null);
const CartDrawer = dynamic(() => import('./CartDrawer').then((m) => m.CartDrawer), { ssr: false }); // downloaded only when the cart is opened
const STORAGE = 'mp-cart-v1';

export const lineKey = (itemId: string, picks: CartPicks) =>
  itemId + '|' + Object.keys(picks).sort().map((g) => `${g}:${[...picks[g]].sort().join(',')}`).join(';');

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
}

function readStored(): CartLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE) ?? '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((l) => l && typeof l.key === 'string' && typeof l.itemId === 'string' && Number.isInteger(l.quantity)
      && l.quantity > 0 && l.quantity <= 20 && Number.isFinite(l.unit_kobo) && l.picks && typeof l.picks === 'object').slice(0, 30);
  } catch { return []; }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    setLines(readStored()); setReady(true);
    const t = setTimeout(() => { void import('./CartDrawer'); }, 2500); // preload the drawer quietly in the background
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE, JSON.stringify(lines)); } catch { /* private mode: cart just won't persist */ }
  }, [lines, ready]);

  const add = useCallback((l: Omit<CartLine, 'key'>) => {
    const key = lineKey(l.itemId, l.picks);
    setLines((cur) => {
      const found = cur.find((x) => x.key === key);
      if (found) return cur.map((x) => (x.key === key ? { ...x, quantity: Math.min(20, x.quantity + l.quantity), unit_kobo: l.unit_kobo } : x));
      return [...cur, { ...l, key }].slice(0, 30);
    });
  }, []);
  const setQty = useCallback((key: string, q: number) =>
    setLines((cur) => (q < 1 ? cur.filter((x) => x.key !== key) : cur.map((x) => (x.key === key ? { ...x, quantity: Math.min(20, q) } : x)))), []);
  const remove = useCallback((key: string) => setLines((cur) => cur.filter((x) => x.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<Ctx>(() => ({
    lines, ready, isOpen, setOpen, add, setQty, remove, clear,
    count: lines.reduce((n, l) => n + l.quantity, 0),
    subtotal: lines.reduce((n, l) => n + l.unit_kobo * l.quantity, 0),
  }), [lines, ready, isOpen, add, setQty, remove, clear]);

  return <CartCtx.Provider value={value}>{children}{isOpen && <CartDrawer />}</CartCtx.Provider>;
}
