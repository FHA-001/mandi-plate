'use server';
import { requireAdmin } from '@/lib/auth';
import { runPurge } from '@/lib/purge';
import type { FormState } from './actions';

export async function runCleanupNow(_p: FormState): Promise<FormState> {
  await requireAdmin();
  try {
    const r = await runPurge();
    return { ok: `Removed personal details from ${r.orders} order${r.orders === 1 ? '' : 's'} and deleted ${r.receipts} receipt image${r.receipts === 1 ? '' : 's'}.` };
  } catch { return { error: 'Cleanup failed. Check that the secret key is set and the Phase 8 SQL was run.' }; }
}
