import { requireAdmin } from '@/lib/auth';
import { SettingsForm, type SettingsRow } from '@/components/admin/SettingsForm';
import { CleanupButton } from '@/components/admin/CleanupButton';

export const metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from('settings').select('*').eq('id', 1).maybeSingle();
  if (!data) return <p>Settings row not found. Run 01_schema.sql again.</p>;
  return (
    <div className="max-w-3xl space-y-6">
      <div><p className="eyebrow">Settings</p><h1 className="font-display mt-3 text-5xl">Restaurant settings</h1></div>
      <SettingsForm s={data as SettingsRow} />
      <CleanupButton />
    </div>
  );
}
