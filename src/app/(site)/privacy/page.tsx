import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { getSettings } from '@/lib/data';

export const metadata: Metadata = { title: 'Privacy Policy', description: 'How The Mandi Plate collects, uses and deletes your personal information.' };
export const revalidate = 300;

export default async function PrivacyPage() {
  const s = await getSettings();
  const h = s.pii_retention_hours;
  const keep = h % 24 === 0 && h >= 48 ? `${h / 24} days` : `${h} hours`;
  const contact = [s.phone && `phone/WhatsApp ${s.phone}`, s.email, s.address].filter(Boolean).join(' · ');

  return (
    <LegalPage eyebrow="Your data" title="Privacy Policy" updated="29 November 2026">
      <p>{s.restaurant_name} (“we”, “us”) takes orders for pickup through this website. This policy explains what personal information we collect, why, who else handles it, and when we delete it. We handle your information in line with the Nigeria Data Protection Act 2023.</p>

      <h2>What we collect</h2>
      <ul>
        <li><b>When you place an order:</b> your name, phone number, optional email address, the items you ordered, your pickup time and any notes you write (for example allergies).</li>
        <li><b>If you pay by bank transfer:</b> the image of your payment receipt that you upload. A receipt can show your bank details, so please crop out anything you do not want to share.</li>
        <li><b>Saved on your own device:</b> your cart and your “add to home screen” preference. This stays in your browser and is not sent to us.</li>
        <li><b>Standard technical data:</b> our hosting provider keeps basic server logs (such as time and page requested) to keep the site secure and working.</li>
      </ul>
      <p>We do not use advertising trackers, we do not sell your data, and we do not ask you to create an account.</p>

      <h2>Why we use it</h2>
      <ul>
        <li>To prepare your order and contact you about it (for example if an item is unavailable).</li>
        <li>To check that your bank transfer was received, and to prevent fraud and fake orders.</li>
        <li>To keep simple sales records without personal details (see below).</li>
      </ul>
      <p>Our lawful basis is that this is needed to provide the order you asked for, plus our legitimate interest in running the restaurant safely.</p>

      <h2>How long we keep it</h2>
      <p>We do not keep customer data longer than needed. About <b>{keep}</b> after your order is finished or cancelled, we automatically remove your name, phone number, email address, notes and receipt image from our system. We keep only the items, total and date of the order, with no personal details, so we can keep accounting records.</p>
      <p>Once your details are removed, we can no longer look up your order by phone number.</p>

      <h2>Who handles your data for us</h2>
      <p>We use trusted service providers to run the website. They process data only to provide their service to us:</p>
      <ul>
        <li><b>Supabase</b>: database and secure file storage (orders and receipt images).</li>
        <li><b>Vercel</b>: website hosting.</li>
        <li><b>Telegram and device notification services</b>: used only to alert our staff about a new order. These alerts contain the order reference, items, total and pickup time, but never your name, phone number or email.</li>
      </ul>
      <p>Some of these providers store data outside Nigeria. We choose providers that protect data with appropriate security measures.</p>

      <h2>Who can see it</h2>
      <p>Only our authorised staff can see order details and receipts. Receipt images are stored privately and are opened only through short-lived secure links.</p>

      <h2>Your rights</h2>
      <p>You may ask us to tell you what we hold about you, correct it, delete it sooner, or stop using it. You can also complain to the Nigeria Data Protection Commission. To make a request, contact us using the details below and quote your order reference.</p>

      <h2>Security</h2>
      <p>We use encrypted connections, restricted staff access and private storage for receipts. No system is perfectly secure, but we work to protect your information.</p>

      <h2>Children</h2>
      <p>Our website is not aimed at children. If you are under 18, please order with an adult.</p>

      <h2>Changes</h2>
      <p>If we change this policy we will update the date at the top of this page.</p>

      <h2>Contact us</h2>
      <p>{s.restaurant_name}{contact ? ` · ${contact}` : ''}</p>
    </LegalPage>
  );
}
