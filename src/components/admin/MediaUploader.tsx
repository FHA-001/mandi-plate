'use client';
import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';

/** Uploads straight from the browser to the public "media" bucket (only admins are allowed by the database). */
export function MediaUploader({
  name, initialUrl, kind, label,
}: { name: string; initialUrl: string | null; kind: 'image' | 'video'; label: string }) {
  const [url, setUrl] = useState(initialUrl ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const input = useRef<HTMLInputElement>(null);

  async function shrink(file: File): Promise<Blob> {
    const bmp = await createImageBitmap(file);
    const max = 1200; const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('resize failed'))), 'image/webp', 0.8));
  }

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    setErr(''); setBusy(true);
    try {
      let body: Blob = file; let ext = 'mp4'; let type = file.type;
      if (kind === 'image') {
        if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) throw new Error('Use a JPG, PNG or WebP photo.');
        if (file.size > 15 * 1024 * 1024) throw new Error('Photo is too large (max 15 MB).');
        body = await shrink(file); ext = 'webp'; type = 'image/webp';
      } else {
        if (!/^video\/(mp4|webm)$/.test(file.type)) throw new Error('Use an MP4 or WebM video.');
        if (file.size > 50 * 1024 * 1024) throw new Error('Video is too large (max 50 MB). Short clips under 15 MB are best.');
        ext = file.type === 'video/webm' ? 'webm' : 'mp4';
      }
      const { createBrowserSupabase } = await import('@/lib/supabase/browser');
      const sb = createBrowserSupabase();
      const path = `menu/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from('media').upload(path, body, { contentType: type, cacheControl: '31536000' });
      if (error) throw new Error('Upload failed. Make sure you are signed in as an admin.');
      setUrl(sb.storage.from('media').getPublicUrl(path).data.publicUrl);
    } catch (x) { setErr(x instanceof Error ? x.message : 'Upload failed.'); }
    finally { setBusy(false); if (input.current) input.current.value = ''; }
  }

  return (
    <div>
      <span className="label">{label}</span>
      <input type="hidden" name={name} value={url} />
      <div className="flex items-center gap-4">
        <div className="grid h-24 w-32 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-dashed border-ink/30 bg-soft">
          {url ? (kind === 'image'
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={url} alt="" className="h-full w-full object-cover" />
            : <video src={url} className="h-full w-full object-cover" muted />) : <ImagePlus className="text-ink/30" />}
        </div>
        <div className="space-y-2">
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="btn btn-outline !py-2 disabled:opacity-60">
            {busy ? <><Loader2 size={16} className="animate-spin" /> Uploading…</> : url ? 'Replace' : 'Upload'}
          </button>
          {url && !busy && (
            <button type="button" onClick={() => setUrl('')} className="flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline">
              <Trash2 size={14} /> Remove
            </button>
          )}
        </div>
      </div>
      <input ref={input} type="file" accept={kind === 'image' ? 'image/jpeg,image/png,image/webp' : 'video/mp4,video/webm'} onChange={onPick} className="hidden" />
      {err && <p role="alert" className="mt-2 text-sm font-semibold text-red-600">{err}</p>}
    </div>
  );
}
