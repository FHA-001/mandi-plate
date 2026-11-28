import { MARQUEE } from '@/config/content';

/** Black strip with scrolling yellow text: a brand "tape" divider. */
export function Marquee() {
  const row = [...MARQUEE, ...MARQUEE];
  return (
    <div aria-hidden className="overflow-hidden border-y-2 border-ink bg-ink py-3 text-sun">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((n) => (
          <div key={n} className="flex shrink-0">
            {row.map((t, i) => (
              <span key={`${n}-${i}`} className="font-display flex items-center gap-6 whitespace-nowrap pr-6 text-xl">
                {t} <span className="text-paper">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
