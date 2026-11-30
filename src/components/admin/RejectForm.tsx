'use client';
import { useState } from 'react';
import { rejectPayment } from '@/app/admin/order-actions';
import { SubmitButton } from './SubmitButton';

export function RejectForm({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="btn btn-outline !border-red-600 !text-red-700">Reject receipt</button>;
  return (
    <form action={rejectPayment} className="w-full space-y-2 rounded-2xl border-2 border-red-500 bg-red-50 p-4">
      <input type="hidden" name="id" value={id} />
      <label className="label" htmlFor={`why-${id}`}>Why? (the customer will see this)</label>
      <input id={`why-${id}`} name="reason" required minLength={3} maxLength={200} placeholder="e.g. Amount does not match / money not received" className="input" />
      <div className="flex gap-3"><SubmitButton className="btn btn-dark !bg-red-700 !text-white" pendingText="Rejecting…">Reject</SubmitButton><button type="button" onClick={() => setOpen(false)} className="text-sm font-semibold underline">Cancel</button></div>
    </form>
  );
}
