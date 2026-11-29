import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { signOut } from '../login/actions';
import { InstallButton } from '@/components/admin/InstallButton';

export const metadata: Metadata = { title: { default: 'Admin', template: '%s | Admin' }, robots: { index: false, follow: false }, manifest: '/admin/manifest.webmanifest', appleWebApp: { capable: true, title: 'Mandi Admin', statusBarStyle: 'default' } };
export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireStaff();
  const isAdmin = profile.role === 'admin';
  const links = [
    { href: '/admin', label: 'Overview', show: true },
    { href: '/admin/orders', label: 'Orders', show: true },
    { href: '/admin/menu', label: 'Menu', show: isAdmin },
    { href: '/admin/categories', label: 'Categories', show: isAdmin },
    { href: '/admin/settings', label: 'Settings', show: isAdmin },
    { href: '/admin/staff', label: 'Staff', show: isAdmin },
  ].filter((l) => l.show);

  return (
    <div className="min-h-svh bg-soft">
      <header className="border-b-2 border-ink bg-paper">
        <div className="stripes h-2" />
        <div className="container-x flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <Link href="/admin" className="flex items-center gap-3">
            <Image src="/brand/logo.png" alt="The Mandi Plate" width={90} height={41} className="h-9 w-auto" />
            <span className="hidden rounded-sm bg-ink px-2 py-0.5 text-[11px] font-bold uppercase tracking-widest text-sun sm:inline">Admin</span>
          </Link>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            <span className="hidden text-ink/60 sm:inline">{profile.email} · {profile.role}</span>
            <InstallButton />
            <Link href="/" target="_blank" className="font-semibold hover:underline">View site</Link>
            <form action={signOut}><button className="btn btn-outline !py-1.5">Sign out</button></form>
          </div>
        </div>
        <nav aria-label="Admin" className="container-x no-scrollbar flex gap-1 overflow-x-auto pb-3">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="shrink-0 rounded-full border-2 border-transparent px-4 py-1.5 text-sm font-bold hover:border-ink hover:bg-sun">{l.label}</Link>
          ))}
        </nav>
      </header>
      <div className="container-x py-8">{children}</div>
    </div>
  );
}
