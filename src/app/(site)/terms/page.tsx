import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/LegalPage';
import { getSettings } from '@/lib/data';

export const metadata: Metadata = { title: 'Terms of Service', description: 'The terms for ordering food from The Mandi Plate for pickup.' };
export const revalidate = 300;

export default async function TermsPage() {
  const s = await getSettings();
  const contact = [s.phone && `phone/WhatsApp ${s.phone}`, s.email, s.address].filter(Boolean).join(' · ');

  return (
    <LegalPage eyebrow="The rules" title="Terms of Service" updated="29 November 2026">
      <p>These terms apply when you order from {s.restaurant_name} through this website. By placing an order you agree to them. Please also read our <Link href="/privacy">Privacy Policy</Link>.</p>

      <h2>Pickup only</h2>
      <p>This website is for ordering food to collect from our restaurant. We do not offer delivery through this website. Our address is {s.address ?? 'shown on the website'}. You choose a pickup time from the times we offer, which fall within our opening hours and allow for preparation.</p>

      <h2>Menu, prices and availability</h2>
      <p>All prices are in Nigerian Naira (₦). Menu items, prices and availability can change, and an item may sell out. Photos are for illustration. If something in your order becomes unavailable, we will contact you.</p>

      <h2>Placing an order</h2>
      <p>Please give a correct name and a working phone number so we can reach you. An order is not confirmed until we confirm it, and for bank transfers, not until we have verified your payment.</p>

      <h2>Payment</h2>
      <ul>
        <li><b>Bank transfer:</b> send the exact total to the account shown on the payment page, put your order reference in the transfer narration, upload your receipt and tap “I’ve paid”. You must do this within the time shown on the payment page, otherwise the order is cancelled automatically and we will not prepare it.</li>
        <li>We check every transfer against our bank account. We may reject a receipt that is unclear, does not match the amount, or does not match a payment we received. You can then upload a new receipt.</li>
        <li><b>Pay on pickup:</b> where offered, you pay at the restaurant when you collect your order.</li>
        <li>Submitting a false or edited receipt is fraud. We may cancel the order and refuse future orders.</li>
      </ul>

      <h2>Changes, cancellations and refunds</h2>
      <p>If you need to change or cancel an order, contact us as soon as possible. Once we have started preparing your food, we may not be able to cancel. If we cancel an order or cannot fulfil one you have already paid for, we will refund the amount to the account you paid from.</p>

      <h2>Collecting your order</h2>
      <p>Please collect your order at your chosen time and quote your order reference. Food is best enjoyed fresh, and we cannot guarantee quality for orders collected long after the chosen time.</p>

      <h2>Allergies</h2>
      <p>If you have an allergy or dietary need, write it in the special instructions and tell us when you collect. Our kitchen handles several ingredients, so we cannot guarantee that any dish is free of allergens.</p>

      <h2>Using the website</h2>
      <p>Please use the website only for genuine orders. Do not try to disrupt it, misuse it or access areas meant for staff. We may refuse or cancel orders that appear fraudulent or abusive.</p>

      <h2>Our responsibility</h2>
      <p>We take care to prepare food safely and run the website reliably, but we cannot promise it will always be available or error-free. Nothing in these terms limits your rights under Nigerian consumer law.</p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the Federal Republic of Nigeria.</p>

      <h2>Contact us</h2>
      <p>{s.restaurant_name}{contact ? ` · ${contact}` : ''}</p>
    </LegalPage>
  );
}
