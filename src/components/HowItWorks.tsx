import { Reveal } from './Reveal';
import { STEPS } from '@/config/content';

export function HowItWorks() {
  return (
    <section id="how" className="section bg-soft">
      <div className="container-x">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">How it works</p>
          <h2 className="font-display mt-4 text-4xl sm:text-6xl">Order in three simple steps</h2>
        </Reveal>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <Reveal delay={i * 0.08} className="border-t-2 border-ink pt-5">
                <span className="font-display text-4xl text-ink/40" aria-hidden>0{i + 1}</span>
                <h3 className="font-display mt-2 text-3xl">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{s.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
