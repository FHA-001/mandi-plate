'use client';
import { useFormStatus } from 'react-dom';

export function SubmitButton({ children, className = 'btn btn-primary', disabled = false, pendingText = 'Saving…' }: { children: React.ReactNode; className?: string; disabled?: boolean; pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending || disabled} className={`${className} disabled:opacity-60`}>
      {pending ? pendingText : children}
    </button>
  );
}

export function ConfirmButton({ children, message, className = 'text-sm font-semibold text-red-600 hover:underline' }: { children: React.ReactNode; message: string; className?: string }) {
  const { pending } = useFormStatus(); // shows "Working…" at once, so a tap never feels ignored
  return (
    <button type="submit" disabled={pending} className={`${className} disabled:opacity-60`} onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }}>
      {pending ? 'Working…' : children}
    </button>
  );
}

export function Notice({ state }: { state: { error?: string; ok?: string } }) {
  if (state.error) return <p role="alert" className="rounded-xl border-2 border-red-500 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">{state.error}</p>;
  if (state.ok) return <p role="status" className="rounded-xl border-2 border-emerald-600 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">{state.ok}</p>;
  return null;
}
