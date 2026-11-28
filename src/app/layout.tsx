import type { Metadata, Viewport } from 'next';
import { Anton, Figtree } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { MobileOrderBar } from '@/components/MobileOrderBar';
import { getSettings } from '@/lib/data';

const display = Anton({ weight: '400', subsets: ['latin'], variable: '--font-display', display: 'swap' });
const sans = Figtree({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'The Mandi Plate | Indian & Arabian Cuisine in Abuja', template: '%s | The Mandi Plate' },
  description: 'Order Indian and Arabian meals online and pick them up fresh in Abuja. Open daily 10am to 10pm.',
  openGraph: {
    type: 'website', siteName: 'The Mandi Plate', locale: 'en_NG',
    title: 'The Mandi Plate | The Taste of Culture',
    description: 'Order Indian and Arabian meals online and pick them up in Abuja.',
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#FFFFFF', width: 'device-width', initialScale: 1 };

export const revalidate = 30;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-sun focus:px-4 focus:py-2 focus:text-ink">
          Skip to content
        </a>
        <Navbar name={settings.restaurant_name} whatsapp={settings.whatsapp} />
        <main id="main">{children}</main>
        <Footer s={settings} />
        <MobileOrderBar />
      </body>
    </html>
  );
}
