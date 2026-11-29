'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from './cart/CartProvider';
import { formatNaira } from '@/lib/format';

/** Sticky bar on phones: shows the cart when it has items, otherwise "Order for pickup" on the homepage. */
export function MobileOrderBar() {
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  const { count, subtotal, setOpen, isOpen } = useCart();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 520);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  const hidden = path === '/checkout' || path.startsWith('/order') || isOpen;
  const hasCart = count > 0;
  const show = !hidden && (hasCart || (path === '/' && scrolled));
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 p-3 transition-transform duration-500 sm:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      {hasCart ? (
        <button type="button" onClick={() => setOpen(true)} className="btn btn-dark w-full !justify-between !py-4">
          <span className="flex items-center gap-2"><ShoppingBag size={16} /> View order · {count}</span><span>{formatNaira(subtotal)}</span>
        </button>
      ) : (
        <Link href="/menu" className="btn btn-primary w-full">Order for pickup <ArrowRight size={16} /></Link>
      )}
    </div>
  );
}
