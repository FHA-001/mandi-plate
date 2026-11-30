import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';

export type Profile = { id: string; email: string | null; full_name: string | null; role: 'admin' | 'staff'; is_active: boolean };

type AuthLike = {
  getClaims?: () => Promise<{ data: { claims?: { sub?: string } } | null; error: unknown }>;
  getUser: () => Promise<{ data: { user: { id: string } | null } }>;
};

/**
 * Who is signed in? Prefers verifying the login token LOCALLY (no network call to the auth server),
 * and falls back to the verified network check on older setups.
 */
async function currentUserId(sb: Awaited<ReturnType<typeof createClient>>): Promise<string | null> {
  const auth = sb.auth as unknown as AuthLike;
  if (typeof auth.getClaims === 'function') {
    try {
      const { data, error } = await auth.getClaims();
      if (!error && data?.claims?.sub) return data.claims.sub;
    } catch { /* fall through to the network check */ }
  }
  const { data: { user } } = await sb.auth.getUser();
  return user?.id ?? null;
}

/**
 * Signed-in ACTIVE staff member, or null. The profile (role + is_active) is ALWAYS read from the database,
 * never trusted from the browser. `cache()` makes the layout and the page share ONE check per request
 * instead of repeating it (it is scoped to a single request, so it can never leak between users).
 */
const loadStaff = cache(async () => {
  const sb = await createClient();
  const id = await currentUserId(sb);
  if (!id) return null;
  const { data } = await sb.from('profiles').select('id,email,full_name,role,is_active').eq('id', id).maybeSingle();
  if (!data || !data.is_active) return null;
  return { sb, user: { id }, profile: data as Profile };
});

export async function getStaff() { return loadStaff(); }

export async function requireStaff() {
  const s = await loadStaff();
  if (!s) redirect('/admin/login?e=access');
  return s;
}

export async function requireAdmin() {
  const s = await requireStaff();
  if (s.profile.role !== 'admin') redirect('/admin');
  return s;
}
