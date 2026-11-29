import type { Metadata, Viewport } from 'next';
import { Anton, Figtree } from 'next/font/google';
import './globals.css';
import { RegisterSW } from '@/components/RegisterSW';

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
  appleWebApp: { capable: true, title: 'Mandi Plate', statusBarStyle: 'default' },
};

export const viewport: Viewport = { themeColor: '#FCF000', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}<RegisterSW /></body>
    </html>
  );
}
