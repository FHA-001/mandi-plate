'use client';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Share, X } from 'lucide-react';

type BIP = Event & { prompt: () => Promise<void> };
type Mode = 'prompt' | 'ios' | 'inapp';
const KEY = 'mp-install-dismissed';
const QUIET_DAYS = 14;

/** Friendly "add to home screen" pop-up for customers. Shown once in a while, never at checkout. */
export function InstallPrompt() {
  const path = usePathname();
  const evt = useRef<BIP | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) return;
    try { if (Date.now() - Number(localStorage.getItem(KEY) ?? 0) < QUIET_DAYS * 86_400_000) return; } catch { /* ignore */ }

    const ua = navigator.userAgent;
    const inApp = /Instagram|FBAN|FBAV|FB_IAB|Line\//i.test(ua); // Instagram's built-in browser cannot install apps
    const ios = /iphone|ipad|ipod/i.test(ua);
    const onPrompt = (e: Event) => { e.preventDefault(); evt.current = e as BIP; };
    const onInstalled = () => { setMode(null); try { localStorage.setItem(KEY, String(Date.now() + 365 * 86_400_000)); } catch { /* ignore */ } };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    const t = setTimeout(() => {
      if (evt.current) setMode('prompt');
      else if (inApp) setMode('inapp');
      else if (ios) setMode('ios');
    }, 12_000);
    return () => { clearTimeout(t); window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled); };
  }, []);

  const blocked = path === '/checkout' || path.startsWith('/order');
  if (!mode || blocked) return null;

  const dismiss = () => { setMode(null); try { localStorage.setItem(KEY, String(Date.now())); } catch { /* ignore */ } };
  const install = async () => { if (evt.current) { await evt.current.prompt(); evt.current = null; } dismiss(); };

  return (
    <div role="dialog" aria-label="Add to home screen" className="fixed inset-x-3 bottom-24 z-[60] rounded-3xl border-2 border-ink bg-paper p-4 shadow-[5px_5px_0_0_#111] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:max-w-sm">
      <button type="button" onClick={dismiss} aria-label="Close" className="absolute right-3 top-3 text-ink/50 hover:text-ink"><X size={18} /></button>
      <div className="flex gap-3">
        <Image src="/icons/icon-192.png" alt="" width={52} height={52} className="h-[52px] w-[52px] shrink-0 rounded-2xl border-2 border-ink" />
        <div className="pr-5">
          <p className="font-display text-2xl leading-none">Order faster next time</p>
          {mode === 'prompt' && <p className="mt-1.5 text-sm text-ink/70">Add The Mandi Plate to your home screen and order in two taps, no browser needed.</p>}
          {mode === 'ios' && <p className="mt-1.5 text-sm text-ink/70">Tap <Share size={14} className="inline -translate-y-px" /> <b>Share</b>, then <b>Add to Home Screen</b> to order in two taps.</p>}
          {mode === 'inapp' && <p className="mt-1.5 text-sm text-ink/70">Open this page in your browser (tap <b>⋯</b> then <b>Open in browser</b>) to add the app to your home screen.</p>}
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        {mode === 'prompt' && <button type="button" onClick={install} className="btn btn-primary !py-2 flex-1">Add to home screen</button>}
        <button type="button" onClick={dismiss} className={mode === 'prompt' ? 'btn btn-outline !py-2' : 'btn btn-outline !py-2 flex-1'}>Not now</button>
      </div>
    </div>
  );
}
