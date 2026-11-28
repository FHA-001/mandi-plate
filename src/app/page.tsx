import { Hero } from '@/components/Hero';
import { HowItWorks } from '@/components/HowItWorks';
import { MenuBrowser } from '@/components/MenuBrowser';
import { StorySplit } from '@/components/StorySplit';
import { OrderCta } from '@/components/OrderCta';
import { Visit } from '@/components/Visit';
import { Reveal } from '@/components/Reveal';
import { Marquee } from '@/components/Marquee';
import { getCategories, getMenuItems, getSettings } from '@/lib/data';
import { getOpenStatus } from '@/lib/hours';
import { whatsappUrl } from '@/lib/format';
import { SAMPLE_CATEGORIES, SAMPLE_ITEMS } from '@/lib/sample';

export const revalidate = 30;

export default async function HomePage() {
  const [settings, cats, menu] = await Promise.all([getSettings(), getCategories(), getMenuItems()]);

  // Sample meals appear ONLY in development when the database has no meals yet.
  const useSample = menu.length === 0 && process.env.NODE_ENV !== 'production';
  const categories = useSample ? SAMPLE_CATEGORIES : cats;
  const items = (useSample ? SAMPLE_ITEMS : menu).slice().sort((a, b) => Number(b.is_featured) - Number(a.is_featured));

  const status = getOpenStatus(settings.opening_hours);
  const wa = whatsappUrl(settings.whatsapp, 'Hello! I would like to place an order.');

  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Restaurant', name: settings.restaurant_name,
    servesCuisine: ['Indian', 'Arabian'], telephone: settings.phone ?? undefined,
    address: settings.address ? { '@type': 'PostalAddress', streetAddress: settings.address, addressCountry: 'NG' } : undefined,
    sameAs: settings.instagram_url ? [settings.instagram_url] : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero name={settings.restaurant_name} tagline={settings.tagline} status={status} whatsappLink={wa} />
      <Marquee />
      <HowItWorks />
      <section id="menu" className="section">
        <div className="container-x">
          <Reveal className="mb-10 max-w-2xl">
            <p className="eyebrow">The menu</p>
            <h2 className="font-display mt-4 text-5xl sm:text-7xl">Popular right now</h2>
            {useSample && (
              <p className="mt-3 rounded-xl border-2 border-dashed border-ink/30 bg-sun/30 px-4 py-2 text-sm font-semibold">
                Development preview: showing sample meals. Add real meals in the admin dashboard.
              </p>
            )}
          </Reveal>
          {items.length > 0 ? (
            <MenuBrowser categories={categories} items={items} limit={6} />
          ) : (
            <div className="rounded-3xl border-2 border-dashed border-ink/30 p-10 text-center">
              <p className="font-display text-3xl">Our menu is coming soon</p>
              <p className="mt-2 text-sm text-ink/60">Check back shortly, or message us on WhatsApp to order.</p>
            </div>
          )}
        </div>
      </section>
      <StorySplit />
      <OrderCta phone={settings.phone} whatsappLink={wa} />
      <Visit s={settings} />
    </>
  );
}
