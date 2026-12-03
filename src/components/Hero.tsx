'use client';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { MEDIA } from '@/config/media';
import { HERO } from '@/config/content';
import { cx } from '@/lib/format';

export function Hero({
  name, tagline, status, whatsappLink,
}: {
  name: string; tagline: string | null;
  status: { open: boolean; label: string }; whatsappLink: string | null;
}) {
  const reduce = useReducedMotion();

  const words = (tagline ?? name).split(' ');
  const last = words.pop() ?? '';
  const head = words.join(' ');

  // One short, quiet fade-up. Nothing moves for visitors who prefer reduced motion.
  const item = (d: number) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay: d, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section className="relative flex items-center overflow-hidden pb-12 pt-28 sm:pt-32 lg:min-h-[90svh]">
      <div className="container-x grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <div>
          <motion.div {...item(0)} className="inline-flex items-center gap-2.5 rounded-full border border-ink/15 bg-paper px-4 py-2 text-xs font-semibold">
            <span className={cx('inline-flex h-2 w-2 rounded-full', status.open ? 'bg-emerald-600' : 'bg-red-600')} aria-hidden />
            {status.label}
          </motion.div>

          <motion.p {...item(0.05)} className="eyebrow mt-7">{HERO.eyebrow}</motion.p>
          <motion.h1 {...item(0.1)} className="font-display mt-5 text-[15vw] leading-[0.92] sm:text-7xl lg:text-8xl">
            {head} <span className="relative isolate inline-block">
              <span className="absolute -inset-x-2 bottom-[0.04em] top-[0.14em] -z-10 bg-sun" />{last}
            </span>
          </motion.h1>
          <motion.p {...item(0.15)} className="mt-6 max-w-lg text-base text-ink/70 sm:text-lg">{HERO.sub}</motion.p>

          <motion.div {...item(0.2)} className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/menu" className="btn btn-primary !px-8 !py-4 text-base">Order for pickup</Link>
            {whatsappLink && (
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline !py-4">
                <MessageCircle size={16} aria-hidden /> WhatsApp us
              </a>
            )}
          </motion.div>
        </div>

        <motion.div {...item(0.1)} className="relative mx-auto w-full max-w-sm lg:max-w-none">
          <div className="stripes absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border-2 border-ink" aria-hidden />
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border-2 border-ink bg-sun">
            {MEDIA.heroVideo && !reduce ? (
              <video className="h-full w-full object-cover" src={MEDIA.heroVideo} poster={MEDIA.heroImage}
                autoPlay muted loop playsInline preload="metadata" aria-hidden />
            ) : (
              <Image src={MEDIA.heroImage} alt={MEDIA.heroAlt} fill priority sizes="(min-width:1024px) 40vw, 90vw" className="object-cover" />
            )}
          </div>
          <p className="font-display absolute bottom-6 left-0 border-2 border-ink bg-sun px-4 py-1.5 text-xl sm:-left-4">
            Pickup only
          </p>
        </motion.div>
      </div>
    </section>
  );
}
