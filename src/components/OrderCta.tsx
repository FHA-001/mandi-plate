import { MessageCircle, Phone } from 'lucide-react';
import { Reveal } from './Reveal';
import { MagneticLink } from './MagneticLink';
import { telUrl } from '@/lib/format';

export function OrderCta({ phone, whatsappLink }: { phone: string | null; whatsappLink: string | null }) {
  return (
    <section className="section pt-0 sm:pt-0">
      <div className="container-x">
        <Reveal className="overflow-hidden rounded-[2rem] border-2 border-ink bg-sun shadow-[6px_6px_0_0_#111]">
          <div className="stripes h-3" />
          <div className="px-6 py-14 text-center sm:px-12 sm:py-20">
            <p className="inline-block rounded-sm bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-sun">Ready when you are</p>
            <h2 className="font-display mx-auto mt-5 max-w-3xl text-5xl sm:text-8xl">Hungry? Order for pickup.</h2>
            <p className="mx-auto mt-5 max-w-md text-ink/75">Pick your meals, choose a pickup time, and we will have it ready.</p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <MagneticLink href="/menu" className="btn btn-dark !px-8 !py-4 text-base">Start your order</MagneticLink>
              {whatsappLink && (
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline !py-4">
                  <MessageCircle size={16} /> WhatsApp
                </a>
              )}
              {phone && <a href={telUrl(phone)} className="btn btn-outline !py-4"><Phone size={16} /> Call</a>}
            </div>
          </div>
          <div className="stripes h-3" />
        </Reveal>
      </div>
    </section>
  );
}
