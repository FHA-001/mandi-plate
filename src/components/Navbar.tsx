'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { useCart } from './cart/CartProvider';
import { NAV_LINKS } from '@/config/content';
import { cx, whatsappUrl } from '@/lib/format';

export function Navbar({ name, whatsapp }: { name: string; whatsapp: string | null }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { count, setOpen: openCart } = useCart();
  const path = usePathname();
  const wa = whatsappUrl(whatsapp, 'Hello! I would like to place an order.');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open]);

  return (
    <header className={cx('fixed inset-x-0 top-0 z-50 transition-all duration-300', scrolled ? 'py-2' : 'py-4')}>
      <div className="container-x">
        <nav
          aria-label="Main"
          className={cx(
            'flex items-center justify-between rounded-full border px-4 py-2 transition-all duration-300 sm:px-6',
            scrolled ? 'glass-strong border-ink/15 shadow-[0_8px_30px_rgba(0,0,0,0.08)]' : 'border-transparent',
          )}
        >
          <Link href="/" onClick={() => setOpen(false)} aria-label={`${name} home`} className="flex items-center">
            <Image src="/brand/logo.png" alt={name} width={140} height={63} priority className="h-10 w-auto sm:h-11" />
          </Link>

          <ul className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={path === l.href ? 'page' : undefined}
                  className={cx('border-b-2 pb-0.5 text-sm font-semibold transition hover:text-ink', path === l.href ? 'border-ink text-ink' : 'border-transparent text-ink/70')}>{l.label}</Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => openCart(true)} aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}
              className="relative grid h-11 w-11 place-items-center rounded-full border-2 border-ink bg-paper transition hover:bg-sun">
              <ShoppingBag size={18} aria-hidden />
              {count > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-sun">{count}</span>}
            </button>
            <div className="hidden sm:block">
              <Link href="/menu" className="btn btn-primary !py-2">Order now</Link>
            </div>
            <button
              type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink md:hidden"
            >
              {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-2 overflow-hidden rounded-2xl border-2 border-ink bg-paper md:hidden"
            >
              <div className="stripes h-2" />
              <ul className="flex flex-col px-5 pt-2">
                {NAV_LINKS.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} onClick={() => setOpen(false)}
                      className="font-display block border-b border-ink/10 py-4 text-3xl">{l.label}</Link>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-3 p-5">
                <Link href="/menu" onClick={() => setOpen(false)} className="btn btn-primary">Order for pickup</Link>
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                    <MessageCircle size={16} /> Order on WhatsApp
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
