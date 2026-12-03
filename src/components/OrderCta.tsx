import Link from 'next/link';
import { MessageCircle, Phone } from 'lucide-react';
import { Reveal } from './Reveal';
import { telUrl } from '@/lib/format';

export function OrderCta({ phone, whatsappLink }: { phone: string | null; whatsappLink: string | null }) {
  return (
    <section className="section pt-0 sm:pt-0">
      <div className="container-x">
        <Reveal className="overflow-hidden rounded-2xl border-2 border-ink bg-sun">
          <div className="stripes h-2.5" aria-hidden />
          <div className="px-6 py-12 text-center sm:px-12 sm:py-16">
            <h2 className="font-display mx-auto max-w-3xl text-4xl sm:text-7xl">Hungry? Order for pickup.</h2>
            <p className="mx-auto mt-4 max-w-md text-ink/80">Pick your meals, choose a pickup time, and we will have it ready.</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/menu" className="btn btn-dark !px-8 !py-4 text-base">Start your order</Link>
              {whatsappLink && (
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline !py-4">
                  <MessageCircle size={16} aria-hidden /> WhatsApp
                </a>
              )}
              {phone && <a href={telUrl(phone)} className="btn btn-outline !py-4"><Phone size={16} aria-hidden /> Call</a>}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
