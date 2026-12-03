import { Clock, MapPin, Phone, Instagram } from 'lucide-react';
import { Reveal } from './Reveal';
import { DAY_KEYS, DAY_LABELS, fmtTime, todayKey } from '@/lib/hours';
import { cx, telUrl } from '@/lib/format';
import type { PublicSettings } from '@/types';

export function Visit({ s }: { s: PublicSettings }) {
  const today = todayKey();
  const rows = DAY_KEYS.map((k) => ({ k, h: s.opening_hours[k] }));
  const first = rows[0].h;
  const same = first && rows.every((r) => r.h && r.h.closed === first.closed && r.h.open === first.open && r.h.close === first.close);
  const maps = s.map_url || (s.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` : null);

  return (
    <section id="visit" className="section pt-0 sm:pt-0">
      <div className="container-x">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Visit us</p>
          <h2 className="font-display mt-4 text-5xl sm:text-7xl">Come and collect your order</h2>
        </Reveal>
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <Reveal className="rounded-2xl border-2 border-ink bg-paper p-7">
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sun"><Clock size={18} aria-hidden /></span><h3 className="font-display text-3xl">Opening hours</h3></div>
            {same && first && !first.closed ? (
              <p className="mt-5 text-lg font-semibold">Every day, {fmtTime(first.open)} – {fmtTime(first.close)}</p>
            ) : (
              <ul className="mt-5 divide-y divide-ink/10 text-sm">
                {rows.map(({ k, h }) => (
                  <li key={k} className={cx('flex justify-between px-2 py-2.5', k === today && 'rounded-lg bg-sun/40 font-bold')}>
                    <span>{DAY_LABELS[k]}</span>
                    <span>{h && !h.closed ? `${fmtTime(h.open)} – ${fmtTime(h.close)}` : 'Closed'}</span>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
          <Reveal delay={0.1} className="rounded-2xl border-2 border-ink bg-paper p-7">
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sun"><MapPin size={18} aria-hidden /></span><h3 className="font-display text-3xl">Find us</h3></div>
            {s.address && <p className="mt-5 text-lg font-semibold leading-relaxed">{s.address}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              {maps && <a href={maps} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Get directions</a>}
              {s.phone && <a href={telUrl(s.phone)} className="btn btn-outline"><Phone size={16} aria-hidden /> {s.phone}</a>}
              {s.instagram_url && (
                <a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  <Instagram size={16} aria-hidden /> Instagram
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
