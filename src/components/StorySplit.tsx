import Image from 'next/image';
import { Reveal } from './Reveal';
import { MEDIA } from '@/config/media';
import { STORY } from '@/config/content';

export function StorySplit() {
  return (
    <section id="story" className="section">
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-[2rem] border-2 border-ink bg-sun" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border-2 border-ink">
            <Image src={MEDIA.storyImage} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="font-display absolute -bottom-5 left-4 rotate-3 border-2 border-ink bg-paper px-4 py-2 text-2xl shadow-[3px_3px_0_0_#111] sm:left-8">
            {STORY.caption}
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">{STORY.eyebrow}</p>
          <h2 className="font-display mt-4 text-5xl sm:text-7xl">{STORY.title}</h2>
          <div className="stripes mt-6 h-2.5 w-24 rounded-full" />
          <div className="mt-6 space-y-4 text-ink/70 sm:text-lg">
            {STORY.paragraphs.map((p) => <p key={p}>{p}</p>)}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
