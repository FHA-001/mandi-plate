import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { supabaseEnv } from './env';

type CookieToSet = { name: string; value: string; options: CookieOptions };

/** Supabase client that acts as the LOGGED-IN staff member (cookie session). RLS applies. */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, key } = supabaseEnv();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(list: CookieToSet[]) {
        try { list.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); } catch { /* called from a Server Component: ignore */ }
      },
    },
  });
}
