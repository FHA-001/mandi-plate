import 'server-only';
import { createClient } from '@supabase/supabase-js';

/**
 * SERVER-ONLY client using the SECRET key. It bypasses Row Level Security,
 * so it is used only inside server actions / server pages, after we validate input ourselves.
 * Importing this file from a client component makes the build fail on purpose.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_SECRET_KEY is missing. Add it to .env.local and to Vercel.');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
