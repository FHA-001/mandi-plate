'use client';
import { useActionState } from 'react';
import { createCategory, deleteCategory, updateCategory, type FormState } from '@/app/admin/actions';
import { ConfirmButton, Notice, SubmitButton } from './SubmitButton';
import type { Category } from '@/types';

export function NewCategoryForm() {
  const [state, action] = useActionState<FormState, FormData>(createCategory, {});
  return (
    <form action={action} className="space-y-3 rounded-2xl border-2 border-ink bg-sun/30 p-5">
      <p className="font-display text-2xl">Add a category</p>
      <Notice state={state} />
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1"><label className="label" htmlFor="nc-name">Name</label><input id="nc-name" name="name" required maxLength={80} className="input" placeholder="e.g. Desserts" /></div>
        <div className="w-28"><label className="label" htmlFor="nc-sort">Order no.</label><input id="nc-sort" name="sort_order" inputMode="numeric" defaultValue="0" className="input" /></div>
        <SubmitButton>Add</SubmitButton>
      </div>
    </form>
  );
}

export function CategoryRow({ c }: { c: Category }) {
  const [state, action] = useActionState<FormState, FormData>(updateCategory, {});
  return (
    <div className="rounded-2xl border border-ink/15 bg-paper p-4">
      <form action={action} className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="id" value={c.id} />
        <div className="min-w-48 flex-1"><label className="label">Name</label><input name="name" required maxLength={80} defaultValue={c.name} className="input" /></div>
        <div className="w-24"><label className="label">Order no.</label><input name="sort_order" inputMode="numeric" defaultValue={c.sort_order} className="input" /></div>
        <label className="flex items-center gap-2 pb-3 text-sm font-semibold"><input type="checkbox" name="is_active" defaultChecked={c.is_active} /> Visible</label>
        <SubmitButton className="btn btn-outline !py-2">Save</SubmitButton>
      </form>
      <div className="mt-2 flex items-center justify-between gap-4">
        <div className="flex-1"><Notice state={state} /></div>
        <form action={deleteCategory}>
          <input type="hidden" name="id" value={c.id} />
          <ConfirmButton message={`Delete "${c.name}"? Its meals will stay but have no category.`}>Delete</ConfirmButton>
        </form>
      </div>
    </div>
  );
}
