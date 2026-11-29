'use client';
import { useActionState } from 'react';
import { saveSettings, type FormState } from '@/app/admin/actions';
import { Notice, SubmitButton } from './SubmitButton';
import { DAY_KEYS, DAY_LABELS } from '@/lib/hours';
import type { OpeningHours } from '@/types';

export type SettingsRow = {
  restaurant_name: string; tagline: string | null; phone: string | null; whatsapp: string | null; email: string | null;
  address: string | null; map_url: string | null; instagram_url: string | null; facebook_url: string | null; tiktok_url: string | null;
  opening_hours: OpeningHours; pickup_enabled: boolean; prep_time_minutes: number; pickup_slot_minutes: number; service_fee_kobo: number;
  bank_transfer_enabled: boolean; pay_on_pickup_enabled: boolean; bank_name: string | null; bank_account_name: string | null;
  bank_account_number: string | null; unpaid_expiry_minutes: number; pii_retention_hours: number;
};

const Section = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <section className="rounded-3xl border-2 border-ink bg-paper p-6">
    <h2 className="font-display text-3xl">{title}</h2>
    {hint && <p className="mt-1 text-sm text-ink/60">{hint}</p>}
    <div className="mt-5 grid gap-4 sm:grid-cols-2">{children}</div>
  </section>
);
const F = ({ label, name, v, type = 'text', wide = false, mode }: { label: string; name: string; v: string | number | null; type?: string; wide?: boolean; mode?: 'numeric' | 'decimal' | 'tel' }) => (
  <div className={wide ? 'sm:col-span-2' : ''}><label className="label" htmlFor={name}>{label}</label>
    <input id={name} name={name} type={type} inputMode={mode} defaultValue={v ?? ''} className="input" /></div>
);

export function SettingsForm({ s }: { s: SettingsRow }) {
  const [state, action] = useActionState<FormState, FormData>(saveSettings, {});
  return (
    <form action={action} className="space-y-6">
      <Notice state={state} />

      <Section title="Restaurant" hint="Shown on the website and footer.">
        <F label="Restaurant name" name="restaurant_name" v={s.restaurant_name} />
        <F label="Tagline" name="tagline" v={s.tagline} />
        <F label="Phone" name="phone" v={s.phone} mode="tel" />
        <F label="WhatsApp number" name="whatsapp" v={s.whatsapp} mode="tel" />
        <F label="Email (optional)" name="email" v={s.email} type="email" />
        <F label="Address" name="address" v={s.address} wide />
        <F label="Google Maps link (optional)" name="map_url" v={s.map_url} wide />
        <F label="Instagram link" name="instagram_url" v={s.instagram_url} />
        <F label="Facebook link" name="facebook_url" v={s.facebook_url} />
        <F label="TikTok link" name="tiktok_url" v={s.tiktok_url} />
      </Section>

      <Section title="Opening hours" hint="Customers can only choose pickup times inside these hours.">
        <div className="sm:col-span-2 divide-y divide-ink/10">
          {DAY_KEYS.map((d) => {
            const h = s.opening_hours[d] ?? { closed: false, open: '10:00', close: '22:00' };
            return (
              <div key={d} className="flex flex-wrap items-center gap-3 py-2.5">
                <span className="w-28 text-sm font-bold">{DAY_LABELS[d]}</span>
                <input type="time" name={`${d}_open`} defaultValue={h.open} className="input !w-auto" aria-label={`${DAY_LABELS[d]} opens`} />
                <span>to</span>
                <input type="time" name={`${d}_close`} defaultValue={h.close} className="input !w-auto" aria-label={`${DAY_LABELS[d]} closes`} />
                <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name={`${d}_closed`} defaultChecked={h.closed} /> Closed</label>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Pickup" hint="Controls the pickup times offered at checkout.">
        <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2"><input type="checkbox" name="pickup_enabled" defaultChecked={s.pickup_enabled} /> Accept pickup orders</label>
        <F label="Preparation time (minutes)" name="prep_time_minutes" v={s.prep_time_minutes} mode="numeric" />
        <F label="Pickup slot length (minutes)" name="pickup_slot_minutes" v={s.pickup_slot_minutes} mode="numeric" />
        <F label="Service fee (₦, 0 for none)" name="service_fee_naira" v={s.service_fee_kobo / 100} mode="decimal" />
      </Section>

      <Section title="Payment" hint="Bank details are only shown to a customer on their own order's payment page.">
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="bank_transfer_enabled" defaultChecked={s.bank_transfer_enabled} /> Bank transfer (customer uploads receipt)</label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="pay_on_pickup_enabled" defaultChecked={s.pay_on_pickup_enabled} /> Pay on pickup</label>
        <F label="Bank name" name="bank_name" v={s.bank_name} />
        <F label="Account name" name="bank_account_name" v={s.bank_account_name} />
        <F label="Account number (10 digits)" name="bank_account_number" v={s.bank_account_number} mode="numeric" />
        <F label="Cancel unpaid transfer orders after (minutes)" name="unpaid_expiry_minutes" v={s.unpaid_expiry_minutes} mode="numeric" />
      </Section>

      <Section title="Customer privacy" hint="Customer name, phone, email, notes and receipt image are removed automatically this long after an order is finished. Order items and totals stay for your records, without personal details.">
        <div className="sm:col-span-2 max-w-xs"><label className="label" htmlFor="pii_retention_hours">Keep customer details for</label>
          <select id="pii_retention_hours" name="pii_retention_hours" defaultValue={s.pii_retention_hours} className="input">
            {[...new Set([24, 48, 72, 168, s.pii_retention_hours])].sort((a, b) => a - b).map((h) => <option key={h} value={h}>{h < 72 || h % 24 ? `${h} hours` : `${h / 24} days`}</option>)}
          </select></div>
      </Section>

      <div className="sticky bottom-4 z-10 flex justify-end"><SubmitButton className="btn btn-primary !px-8 !py-4 text-base">Save settings</SubmitButton></div>
    </form>
  );
}
