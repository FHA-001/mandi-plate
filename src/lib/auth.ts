import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';

export type Profile = { id: string; email: string | null; full_name: string | null; role: 'admin' | 'staff'; is_active: boolean };

/** Returns the signed-in ACTIVE staff member, or null. Always checks the database, never trusts the browser. */
export async function getStaff() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.from('profiles').select('id,email,full_name,role,is_active').eq('id', user.id).maybeSingle();
  if (!data || !data.is_active) return null;
  return { sb, user, profile: data as Profile };
}

export async function requireStaff() {
  const s = await getStaff();
  if (!s) redirect('/admin/login?e=access');
  return s;
}

export async function requireAdmin() {
  const s = await requireStaff();
  if (s.profile.role !== 'admin') redirect('/admin');
  return s;
}
