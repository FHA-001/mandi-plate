'use client';
import { useActionState, useRef, useState, useTransition } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { submitReceipt, type FormState } from '@/app/(site)/actions';
import { Notice } from '@/components/admin/SubmitButton';

async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('resize'))), 'image/webp', 0.85));
}

export function ReceiptForm({ reference }: { reference: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(submitReceipt, {});
  const [, startTransition] = useTransition();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [localErr, setLocalErr] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; setLocalErr('');
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { setLocalErr('Please choose a JPG, PNG or WebP image (a screenshot of your receipt works).'); return; }
    if (f.size > 15 * 1024 * 1024) { setLocalErr('That image is too large.'); return; }
    setFile(f); setPreview(URL.createObjectURL(f));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) { setLocalErr('Please upload your receipt first.'); return; }
    setBusy(true); setLocalErr('');
    try {
      const blob = await shrink(file);
      const fd = new FormData();
      fd.set('ref', reference);
      fd.set('receipt', new File([blob], 'receipt.webp', { type: 'image/webp' }));
      startTransition(() => formAction(fd));
    } catch { setLocalErr('Could not read that image. Try a screenshot instead.'); }
    finally { setBusy(false); }
  }

  const working = busy || pending;
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Notice state={localErr ? { error: localErr } : state} />
      <button type="button" onClick={() => input.current?.click()}
        className="grid w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-ink/40 bg-soft p-4 text-center transition hover:border-ink">
        {preview
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={preview} alt="Your receipt" className="max-h-64 rounded-lg object-contain" />
          : <span className="flex flex-col items-center gap-2 py-6 text-sm font-semibold text-ink/70"><ImagePlus size={28} /> Tap to upload your receipt</span>}
      </button>
      {preview && <button type="button" onClick={() => input.current?.click()} className="text-sm font-semibold underline">Choose a different image</button>}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="hidden" />
      <button type="submit" disabled={working || !file} className="btn btn-primary w-full !py-4 text-base disabled:opacity-60">
        {working ? <><Loader2 size={18} className="animate-spin" /> Sending…</> : "I've paid"}
      </button>
      <p className="text-center text-xs text-ink/55">We check every transfer against our bank account before your order is confirmed.</p>
    </form>
  );
}
