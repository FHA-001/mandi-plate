'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

/** Sticky "Order for pickup" bar on phones (most visitors arrive from Instagram on mobile). */
export function MobileOrderBar() {
  const [show, setShow] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const on = () => setShow(window.scrollY > 520);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  if (path !== '/') return null;
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 p-3 transition-transform duration-500 sm:hidden ${show ? 'translate-y-0' : 'translate-y-full'}`}
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <Link href="/menu" className="btn btn-primary w-full">
        Order for pickup <ArrowRight size={16} />
      </Link>
    </div>
  );
}
