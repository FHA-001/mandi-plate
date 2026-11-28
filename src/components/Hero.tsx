'use client';
import Image from 'next/image';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { MagneticLink } from './MagneticLink';
import { MEDIA } from '@/config/media';
import { HERO } from '@/config/content';
import { cx } from '@/lib/format';

export function Hero({
  name, tagline, status, whatsappLink,
}: {
  name: string; tagline: string | null;
  status: { open: boolean; label: string }; whatsappLink: string | null;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);        // subtle parallax inside the frame
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 1.16]);

  const words = (tagline ?? name).split(' ');
  const last = words.pop() ?? '';
  const head = words.join(' ');

  const item = (d: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay: d, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-28 sm:pt-32">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <motion.div {...item(0.05)} className="glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold">
            <span className="relative flex h-2 w-2">
              {status.open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />}
              <span className={cx('relative inline-flex h-2 w-2 rounded-full', status.open ? 'bg-emerald-500' : 'bg-red-500')} />
            </span>
            {status.label}
          </motion.div>

          <motion.p {...item(0.15)} className="eyebrow mt-8">{HERO.eyebrow}</motion.p>
          <motion.h1 {...item(0.25)} className="font-display mt-5 text-[22vw] leading-[0.9] sm:text-8xl lg:text-9xl">
            {head} <span className="relative isolate inline-block">
              <span className="absolute -inset-x-2 bottom-[0.04em] top-[0.14em] -z-10 -rotate-1 bg-sun" />{last}
            </span>
          </motion.h1>
          <motion.p {...item(0.4)} className="mt-7 max-w-lg text-base text-ink/70 sm:text-lg">{HERO.sub}</motion.p>

          <motion.div {...item(0.55)} className="mt-9 flex flex-wrap items-center gap-3">
            <MagneticLink href="/menu" className="btn btn-primary !px-8 !py-4 text-base">Order for pickup</MagneticLink>
            {whatsappLink && (
              <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline !py-4">
                <MessageCircle size={16} /> WhatsApp us
              </a>
            )}
          </motion.div>
        </div>

        <motion.div {...item(0.3)} className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="stripes absolute inset-0 translate-x-4 translate-y-4 rounded-[2rem] border-2 border-ink" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border-2 border-ink bg-sun">
            <motion.div style={reduce ? undefined : { y, scale }} className="absolute inset-0">
              {MEDIA.heroVideo ? (
                <video className="h-full w-full object-cover" src={MEDIA.heroVideo} poster={MEDIA.heroImage}
                  autoPlay muted loop playsInline preload="metadata" aria-hidden />
              ) : (
                <Image src={MEDIA.heroImage} alt="" fill priority sizes="(min-width:1024px) 40vw, 90vw" className="object-cover" />
              )}
            </motion.div>
          </div>
          <div className="font-display absolute -left-3 bottom-10 -rotate-6 border-2 border-ink bg-sun px-4 py-2 text-2xl shadow-[3px_3px_0_0_#111] sm:-left-6">
            Pickup only
          </div>
        </motion.div>
      </div>
    </section>
  );
}
