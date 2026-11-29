import Image from 'next/image';
import { redirect } from 'next/navigation';
import { getStaff } from '@/lib/auth';
import { LoginForm } from './LoginForm';
import { InstallButton } from '@/components/admin/InstallButton';

export const metadata = {
  title: 'Staff login', robots: { index: false, follow: false },
  manifest: '/admin/manifest.webmanifest', // installs the STAFF app, not the customer app
  appleWebApp: { capable: true, title: 'Mandi Admin', statusBarStyle: 'default' as const },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams;
  let staff = null;
  try { staff = await getStaff(); } catch { /* env missing: show the form */ }
  if (staff) redirect('/admin');
  return (
    <main className="grid min-h-svh place-items-center bg-soft px-5 py-10">
      <div className="w-full max-w-sm overflow-hidden rounded-3xl border-2 border-ink bg-paper shadow-[6px_6px_0_0_#111]">
        <div className="stripes h-3" />
        <div className="p-7">
          <Image src="/brand/logo.png" alt="The Mandi Plate" width={160} height={72} className="mx-auto h-16 w-auto" />
          <h1 className="font-display mt-5 text-center text-4xl">Staff login</h1>
          {e === 'access' && <p className="mt-4 rounded-xl border-2 border-red-500 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">Please sign in with a staff account.</p>}
          <LoginForm />
          <div className="mt-5 flex justify-center"><InstallButton /></div>
        </div>
      </div>
    </main>
  );
}
