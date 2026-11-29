'use client';
import { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { OptionGroup } from '@/types';

type G = { name: string; required: boolean; multiple: boolean; options: { name: string; naira: string }[] };

const fromDb = (gs: OptionGroup[]): G[] => gs.map((g) => ({
  name: g.name, required: g.required, multiple: g.multiple,
  options: g.options.map((o) => ({ name: o.name, naira: String(o.price_kobo / 100) })),
}));

/** Lets staff add choices like "Choose your meat: Chicken / Lamb (+N2,500)". Saved as JSON in a hidden field. */
export function OptionGroupsEditor({ initial }: { initial: OptionGroup[] }) {
  const [groups, setGroups] = useState<G[]>(() => fromDb(initial));

  const json = useMemo(() => JSON.stringify(groups.map((g) => ({
    name: g.name, required: g.required, multiple: g.multiple,
    options: g.options.map((o) => ({ name: o.name, price_kobo: Math.round((Number(o.naira) || 0) * 100) })),
  }))), [groups]);

  const upG = (i: number, p: Partial<G>) => setGroups((gs) => gs.map((g, j) => (j === i ? { ...g, ...p } : g)));
  const upO = (i: number, k: number, p: Partial<G['options'][number]>) =>
    upG(i, { options: groups[i].options.map((o, j) => (j === k ? { ...o, ...p } : o)) });

  return (
    <div>
      <input type="hidden" name="option_groups" value={json} />
      <p className="text-sm text-ink/60">
        Only for meals with choices (meat, size, extras). The price above is the starting price; enter the <b>extra</b> amount for dearer choices (0 for the cheapest).
      </p>
      <div className="mt-4 space-y-4">
        {groups.map((g, i) => (
          <div key={i} className="rounded-2xl border-2 border-ink/15 p-4">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <label className="label">Group name</label>
                <input className="input" value={g.name} placeholder="e.g. Choose your meat" onChange={(e) => upG(i, { name: e.target.value })} />
              </div>
              <button type="button" aria-label="Remove group" onClick={() => setGroups((gs) => gs.filter((_, j) => j !== i))} className="mt-7 text-red-600"><X size={18} /></button>
            </div>
            <div className="mt-3 flex flex-wrap gap-5 text-sm font-semibold">
              <label className="flex items-center gap-2"><input type="checkbox" checked={g.required} onChange={(e) => upG(i, { required: e.target.checked })} /> Customer must choose</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={g.multiple} onChange={(e) => upG(i, { multiple: e.target.checked })} /> Can pick several</label>
            </div>
            <div className="mt-4 space-y-2">
              {g.options.map((o, k) => (
                <div key={k} className="flex items-center gap-2">
                  <input className="input min-w-0" value={o.name} placeholder="Choice (e.g. Lamb)" onChange={(e) => upO(i, k, { name: e.target.value })} />
                  <div className="flex w-28 shrink-0 items-center gap-1 sm:w-40">
                    <span className="text-sm font-bold">+₦</span>
                    <input className="input" inputMode="decimal" value={o.naira} onChange={(e) => upO(i, k, { naira: e.target.value })} aria-label="Extra price in naira" />
                  </div>
                  <button type="button" aria-label="Remove choice" onClick={() => upG(i, { options: g.options.filter((_, j) => j !== k) })} className="text-ink/50 hover:text-red-600"><X size={16} /></button>
                </div>
              ))}
              <button type="button" onClick={() => upG(i, { options: [...g.options, { name: '', naira: '0' }] })} className="flex items-center gap-1 text-sm font-semibold hover:underline"><Plus size={14} /> Add choice</button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setGroups((gs) => [...gs, { name: '', required: true, multiple: false, options: [{ name: '', naira: '0' }, { name: '', naira: '0' }] }])}
        className="btn btn-outline mt-4 !py-2"><Plus size={16} /> Add option group</button>
    </div>
  );
}
