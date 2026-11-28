import { ShoppingBag, Landmark, UtensilsCrossed } from 'lucide-react';
import { Reveal } from './Reveal';
import { STEPS } from '@/config/content';

const ICONS = [UtensilsCrossed, Landmark, ShoppingBag];

export function HowItWorks() {
  return (
    <section id="how" className="section bg-soft">
      <div className="container-x">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">How it works</p>
          <h2 className="font-display mt-4 text-5xl sm:text-7xl">Order in three simple steps</h2>
        </Reveal>
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => {
            const Icon = ICONS[i];
            return (
              <li key={s.title}>
                <Reveal delay={i * 0.1} className="h-full rounded-3xl border-2 border-ink bg-paper p-7 shadow-[5px_5px_0_0_#111]">
                  <div className="flex items-center justify-between">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-sun"><Icon size={22} /></span>
                    <span className="font-display text-7xl text-sun [-webkit-text-stroke:2px_#111]">0{i + 1}</span>
                  </div>
                  <h3 className="font-display mt-6 text-3xl">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/65">{s.text}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
