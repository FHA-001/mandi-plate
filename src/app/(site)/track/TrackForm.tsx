'use client';
import { useActionState } from 'react';
import { trackOrder, type FormState } from '../actions';
import { Notice, SubmitButton } from '@/components/admin/SubmitButton';

export function TrackForm() {
  const [state, action] = useActionState<FormState, FormData>(trackOrder, {});
  return (
    <form action={action} className="space-y-4">
      <Notice state={state} />
      <div><label className="label" htmlFor="ref">Order reference</label><input id="ref" name="ref" required placeholder="MP-XXXXXXXX" autoCapitalize="characters" className="input uppercase" /></div>
      <div><label className="label" htmlFor="phone">Phone number</label><input id="phone" name="phone" required type="tel" inputMode="tel" className="input" /></div>
      <SubmitButton className="btn btn-primary w-full" pendingText="Searching…">Find my order</SubmitButton>
    </form>
  );
}
