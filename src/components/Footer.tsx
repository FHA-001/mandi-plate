import Image from 'next/image';
import Link from 'next/link';
import { Instagram, MapPin, Phone } from 'lucide-react';
import { NAV_LINKS } from '@/config/content';
import { telUrl } from '@/lib/format';
import type { PublicSettings } from '@/types';

export function Footer({ s }: { s: PublicSettings }) {
  const handle = s.instagram_url ? s.instagram_url.replace(/\/+$/, '').split('/').pop() : null;
  return (
    <footer className="bg-soft">
      <div className="stripes h-3" />
      <div className="container-x grid gap-10 pb-24 pt-14 sm:pb-14 md:grid-cols-3">
        <div>
          <Image src="/brand/logo.png" alt={s.restaurant_name} width={200} height={90} className="h-16 w-auto" />
          {s.tagline && <p className="mt-2 text-sm font-semibold text-ink/60">{s.tagline}</p>}
          <p className="mt-4 text-sm text-ink/70">Order online · Pickup only</p>
        </div>
        <nav aria-label="Footer">
          <p className="eyebrow">Explore</p>
          <ul className="mt-4 space-y-2 text-sm font-semibold">
            {NAV_LINKS.map((l) => <li key={l.href}><Link href={l.href} className="text-ink/70 hover:text-ink hover:underline">{l.label}</Link></li>)}
          </ul>
        </nav>
        <div>
          <p className="eyebrow">Contact</p>
          <ul className="mt-4 space-y-3 text-sm text-ink/70">
            {s.address && <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0" />{s.address}</li>}
            {s.phone && <li className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0" /><a href={telUrl(s.phone)} className="hover:underline">{s.phone}</a></li>}
            {s.instagram_url && <li className="flex gap-2"><Instagram size={16} className="mt-0.5 shrink-0" /><a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="hover:underline">{handle ? `@${handle}` : 'Instagram'}</a></li>}
          </ul>
        </div>
      </div>
      <div className="container-x flex flex-wrap items-center justify-between gap-3 pb-8 text-xs text-ink/70">
        <p>© {new Date().getFullYear()} {s.restaurant_name}. All rights reserved.</p>
        <p className="flex gap-4 font-semibold"><Link href="/privacy" className="hover:underline">Privacy Policy</Link><Link href="/terms" className="hover:underline">Terms of Service</Link></p>
      </div>
    </footer>
  );
}
