'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { saveItem, type FormState } from '@/app/admin/actions';
import { MediaUploader } from './MediaUploader';
import { OptionGroupsEditor } from './OptionGroupsEditor';
import { Notice, SubmitButton } from './SubmitButton';
import type { Category, MenuItem } from '@/types';

export function ItemForm({ categories, item }: { categories: Category[]; item?: MenuItem }) {
  const [state, action] = useActionState<FormState, FormData>(saveItem, {});
  return (
    <form action={action} className="space-y-6">
      {item && <input type="hidden" name="id" value={item.id} />}
      <Notice state={state} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label" htmlFor="name">Meal name</label>
          <input id="name" name="name" required maxLength={120} defaultValue={item?.name} className="input" /></div>
        <div><label className="label" htmlFor="category_id">Category</label>
          <select id="category_id" name="category_id" defaultValue={item?.category_id ?? ''} className="input">
            <option value="">No category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></div>
        <div><label className="label" htmlFor="price_naira">Price (₦){' '}<span className="font-normal normal-case text-ink/50">starting price</span></label>
          <input id="price_naira" name="price_naira" required inputMode="decimal" defaultValue={item ? item.price_kobo / 100 : ''} className="input" placeholder="12500" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={3} maxLength={800} defaultValue={item?.description ?? ''} className="input" /></div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <MediaUploader name="image_url" kind="image" label="Photo" initialUrl={item?.image_url ?? null} />
        <MediaUploader name="video_url" kind="video" label="Short video (optional)" initialUrl={item?.video_url ?? null} />
      </div>

      <div><span className="label">Choices (meat, size, extras)</span><OptionGroupsEditor initial={item?.option_groups ?? []} /></div>

      <div className="grid gap-5 sm:grid-cols-[1fr_auto]">
        <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold">
          <label className="flex items-center gap-2"><input type="checkbox" name="is_available" defaultChecked={item?.is_available ?? true} /> Available (untick = Sold out)</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="is_featured" defaultChecked={item?.is_featured ?? false} /> Popular / featured</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="is_active" defaultChecked={item?.is_active ?? true} /> Show on website</label>
        </div>
        <div className="w-32"><label className="label" htmlFor="sort_order">Order no.</label>
          <input id="sort_order" name="sort_order" inputMode="numeric" defaultValue={item?.sort_order ?? 0} className="input" /></div>
      </div>

      <div className="flex items-center gap-4">
        <SubmitButton>{item ? 'Save changes' : 'Add meal'}</SubmitButton>
        <Link href="/admin/menu" className="text-sm font-semibold hover:underline">Cancel</Link>
      </div>
    </form>
  );
}
