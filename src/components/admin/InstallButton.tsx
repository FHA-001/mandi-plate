'use client';
import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

type BIP = Event & { prompt: () => Promise<void> };

/** Android/Chrome: one-tap install. iPhone/iPad: a centred help card with the Add to Home Screen steps. Hidden once installed. */
export function InstallButton() {
  const [evt, setEvt] = useState<BIP | null>(null);
  const [ios, setIos] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const on = (e: Event) => { e.preventDefault(); setEvt(e as BIP); };
    window.addEventListener('beforeinstallprompt', on);
    return () => window.removeEventListener('beforeinstallprompt', on);
  }, []);

  useEffect(() => {
    if (!help) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setHelp(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [help]);

  if (installed || (!evt && !ios)) return null;
  return (
    <>
      <button type="button" className="btn btn-outline !py-1.5" onClick={async () => { if (evt) { await evt.prompt(); setEvt(null); } else setHelp(true); }}>
        <Download size={15} /> Install app
      </button>

      {help && (
        // Fixed to the screen (not to the button), so it can never be cut off on any phone, tablet or laptop.
        <div className="fixed inset-0 z-[90] flex items-end justify-center p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Install the app">
          <button type="button" aria-label="Close" onClick={() => setHelp(false)} className="absolute inset-0 bg-ink/50" />
          <div className="relative w-full max-w-sm rounded-3xl border-2 border-ink bg-paper p-5 shadow-[5px_5px_0_0_#111]">
            <button type="button" onClick={() => setHelp(false)} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border-2 border-ink"><X size={16} /></button>
            <p className="font-display pr-10 text-3xl">Install on iPhone / iPad</p>
            <ol className="mt-3 space-y-3 text-sm font-semibold">
              <li className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sun">1</span><span>Open this page in <b>Safari</b> and tap the <Share size={14} className="inline -translate-y-px" /> <b>Share</b> button.</span></li>
              <li className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sun">2</span><span>Scroll down and tap <b>Add to Home Screen</b>.</span></li>
              <li className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sun">3</span><span>Tap <b>Add</b>. Then open the app from your home screen.</span></li>
            </ol>
            <button type="button" onClick={() => setHelp(false)} className="btn btn-primary mt-5 w-full">Got it</button>
          </div>
        </div>
      )}
    </>
  );
}
