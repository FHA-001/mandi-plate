'use client';
import { useActionState } from 'react';
import { runCleanupNow } from '@/app/admin/maintenance-actions';
import type { FormState } from '@/app/admin/actions';
import { Notice, SubmitButton } from './SubmitButton';

export function CleanupButton() {
  const [state, action] = useActionState<FormState, FormData>(runCleanupNow, {});
  return (
    <form action={action} className="space-y-3 rounded-3xl border-2 border-dashed border-ink/30 bg-paper p-6">
      <h2 className="font-display text-3xl">Privacy cleanup</h2>
      <p className="text-sm text-ink/65">This runs automatically every night. You can also run it now to remove personal details from finished orders that are past the retention time above.</p>
      <Notice state={state} />
      <SubmitButton className="btn btn-outline" pendingText="Cleaning…">Run cleanup now</SubmitButton>
    </form>
  );
}
