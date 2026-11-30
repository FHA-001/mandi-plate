import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { MobileOrderBar } from '@/components/MobileOrderBar';
import { InstallPromptLazy } from '@/components/InstallPromptLazy';
import { CartProvider } from '@/components/cart/CartProvider';
import { getSettings } from '@/lib/data';

export const revalidate = 30;
export const metadata: Metadata = { manifest: '/site.webmanifest' }; // customer app; staff have their own in /admin

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <CartProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-sun focus:px-4 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <Navbar name={settings.restaurant_name} whatsapp={settings.whatsapp} />
      <main id="main">{children}</main>
      <Footer s={settings} />
      <MobileOrderBar />
      <InstallPromptLazy />
    </CartProvider>
  );
}
