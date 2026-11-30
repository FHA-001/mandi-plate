import type { Metadata } from 'next';
import { CheckoutForm } from '@/components/order/CheckoutForm';
import { getSettings } from '@/lib/data';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false, follow: false } };
export const revalidate = 30; // static + refreshed every 30 s: the page frame opens instantly

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <section className="container-x pb-28 pt-32 sm:pt-40">
      <p className="eyebrow">Almost there</p>
      <h1 className="font-display mt-4 text-5xl sm:text-7xl">Checkout</h1>
      <div className="mt-10"><CheckoutForm s={settings} /></div>
    </section>
  );
}
