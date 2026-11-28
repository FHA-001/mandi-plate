import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Read-only client for public pages. Uses the PUBLISHABLE key (sb_publishable_...).
 * The old NEXT_PUBLIC_SUPABASE_ANON_KEY name is still accepted so nothing breaks.
 */
export function getPublicClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes('YOUR-PROJECT')) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
