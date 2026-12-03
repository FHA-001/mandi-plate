import { INFO_STRIP } from '@/config/content';

/** Black strip of short facts under the hero. Static (no scrolling) so it never competes with the food. */
export function Marquee() {
  return (
    <div className="border-y-2 border-ink bg-ink text-sun">
      <ul className="container-x flex flex-wrap items-center justify-center gap-x-6 gap-y-1 py-3 text-sm font-semibold sm:gap-x-10">
        {INFO_STRIP.map((t) => (
          <li key={t} className="flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-sun" />{t}
          </li>
        ))}
      </ul>
    </div>
  );
}
