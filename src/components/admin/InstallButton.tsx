'use client';
import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

type BIP = Event & { prompt: () => Promise<void> };

/** Android/Chrome: one-tap install. iPhone/iPad: shows the Add to Home Screen steps. Hidden once installed. */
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

  if (installed || (!evt && !ios)) return null;
  return (
    <div className="relative">
      <button type="button" className="btn btn-outline !py-1.5" onClick={async () => { if (evt) { await evt.prompt(); setEvt(null); } else setHelp((v) => !v); }}>
        <Download size={15} /> Install app
      </button>
      {help && <p className="absolute right-0 z-20 mt-2 w-64 rounded-2xl border-2 border-ink bg-paper p-3 text-xs font-semibold shadow-[4px_4px_0_0_#111]">Tap the <b>Share</b> button in Safari, then <b>Add to Home Screen</b>.</p>}
    </div>
  );
}
