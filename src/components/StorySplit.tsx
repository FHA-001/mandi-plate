import Image from 'next/image';
import { Reveal } from './Reveal';
import { MEDIA } from '@/config/media';
import { STORY } from '@/config/content';

export function StorySplit() {
  return (
    <section id="story" className="section">
      <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <figure>
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border-2 border-ink">
              <Image src={MEDIA.storyImage} alt={MEDIA.storyAlt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </div>
            <figcaption className="font-display mt-3 text-2xl">{STORY.caption}</figcaption>
          </figure>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="eyebrow">{STORY.eyebrow}</p>
          <h2 className="font-display mt-4 text-4xl sm:text-6xl">{STORY.title}</h2>
          <div className="stripes mt-6 h-2 w-20" aria-hidden />
          <div className="mt-6 space-y-4 text-ink/75 sm:text-lg">
            {STORY.paragraphs.map((p) => <p key={p}>{p}</p>)}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
