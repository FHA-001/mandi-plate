import type { Metadata } from 'next';
import { TrackForm } from './TrackForm';

export const metadata: Metadata = { title: 'Track your order', robots: { index: false, follow: false } };

export default function TrackPage() {
  return (
    <section className="container-x pb-28 pt-32 sm:pt-40">
      <p className="eyebrow">Your order</p>
      <h1 className="font-display mt-4 text-6xl sm:text-7xl">Track your order</h1>
      <p className="mt-3 max-w-md text-ink/65">Enter your order reference and the phone number you used.</p>
      <div className="mt-8 max-w-md rounded-3xl border-2 border-ink bg-paper p-6"><TrackForm /></div>
    </section>
  );
}
