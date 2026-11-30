'use client';
import { useOptimistic } from 'react';
import { setItemFlag } from '@/app/admin/actions';

/** Sold out / Popular / Visible switch. The button changes the instant you tap it; the server saves in the background. */
export function FlagToggle({ id, field, on, labelOn, labelOff }: { id: string; field: string; on: boolean; labelOn: string; labelOff: string }) {
  const [value, setValue] = useOptimistic(on, (_cur: boolean, next: boolean) => next);
  async function action(fd: FormData) {
    setValue(!value);
    await setItemFlag(fd);
  }
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} /><input type="hidden" name="field" value={field} /><input type="hidden" name="value" value={String(!value)} />
      <button title={`Click to turn ${value ? 'off' : 'on'}`} className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-bold ${value ? 'bg-sun' : 'bg-paper text-ink/50'}`}>{value ? labelOn : labelOff}</button>
    </form>
  );
}
