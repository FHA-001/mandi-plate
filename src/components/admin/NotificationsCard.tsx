'use client';
import { useEffect, useState } from 'react';
import { Bell, BellOff, Send } from 'lucide-react';
import { removePushSubscription, savePushSubscription, sendTestNotification } from '@/app/admin/push-actions';

function keyToBuffer(b64url: string): ArrayBuffer {
  const pad = '='.repeat((4 - (b64url.length % 4)) % 4);
  const raw = atob((b64url + pad).replace(/-/g, '+').replace(/_/g, '/'));
  const buf = new ArrayBuffer(raw.length);
  const view = new Uint8Array(buf);
  for (let i = 0; i < raw.length; i++) view[i] = raw.charCodeAt(i);
  return buf;
}

/** Lets each staff member turn on phone/tablet alerts for new orders and receipts. */
export function NotificationsCard({ pushConfigured, telegramConfigured }: { pushConfigured: boolean; telegramConfigured: boolean }) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [needsInstall, setNeedsInstall] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [perm, setPerm] = useState<NotificationPermission>('default');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const ok = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    setNeedsInstall(ios && !standalone);
    setSupported(ok);
    if (!ok) return;
    setPerm(Notification.permission);
    navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => setSubscribed(!!s)).catch(() => undefined);
  }, []);

  async function enable() {
    setBusy(true); setMsg('');
    try {
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!key) throw new Error('Notifications are not set up on the server yet.');
      const p = await Notification.requestPermission();
      setPerm(p);
      if (p !== 'granted') throw new Error('Notifications were blocked. Allow them in your browser or phone settings, then try again.');
      const reg = await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBuffer(key) }));
      const res = await savePushSubscription(sub.toJSON(), navigator.userAgent);
      if (!res.ok) throw new Error(res.error ?? 'Could not save.');
      setSubscribed(true); setMsg('Notifications are ON for this device.');
    } catch (e) { setMsg(e instanceof Error ? e.message : 'Something went wrong.'); }
    finally { setBusy(false); }
  }

  async function disable() {
    setBusy(true); setMsg('');
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) { await removePushSubscription(sub.endpoint); await sub.unsubscribe(); }
      setSubscribed(false); setMsg('Notifications are OFF for this device.');
    } catch { setMsg('Could not turn off. Try again.'); }
    finally { setBusy(false); }
  }

  async function test() {
    setBusy(true); setMsg('');
    try {
      const r = await sendTestNotification();
      setMsg(`Test sent to ${r.push} device${r.push === 1 ? '' : 's'}${r.telegram ? ' and the Telegram group' : ''}.${r.push === 0 && !r.telegram ? ' Nothing reached any channel yet.' : ''}`);
    } catch { setMsg('Test failed. Check the server settings.'); }
    finally { setBusy(false); }
  }

  return (
    <section className="rounded-3xl border-2 border-ink bg-paper p-6">
      <h2 className="font-display text-3xl">Order alerts</h2>
      <p className="mt-1 text-sm text-ink/65">Get a buzz on this phone or tablet when a new order or payment receipt arrives, even when the app is closed.</p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {supported === false && <p className="text-sm font-semibold text-red-700">This browser does not support notifications. Try Chrome on Android, or install the app on iPhone.</p>}
        {supported && needsInstall && (
          <p className="rounded-xl bg-sun/40 px-3 py-2 text-sm font-semibold">iPhone/iPad: first tap <b>Share → Add to Home Screen</b>, open the app from your Home Screen, then come back here to turn on alerts.</p>
        )}
        {supported && !needsInstall && !pushConfigured && <p className="text-sm font-semibold text-red-700">Phone alerts are not set up on the server yet (missing notification keys).</p>}
        {supported && !needsInstall && pushConfigured && (
          <>
            {!subscribed
              ? <button type="button" onClick={enable} disabled={busy || perm === 'denied'} className="btn btn-primary disabled:opacity-60"><Bell size={16} /> Turn on alerts on this device</button>
              : <button type="button" onClick={disable} disabled={busy} className="btn btn-outline"><BellOff size={16} /> Turn off on this device</button>}
            <button type="button" onClick={test} disabled={busy} className="btn btn-outline"><Send size={16} /> Send test alert</button>
          </>
        )}
      </div>
      {perm === 'denied' && <p className="mt-3 text-sm font-semibold text-red-700">Notifications are blocked for this site. Open your browser or phone settings, allow notifications for this site, then reload.</p>}
      {msg && <p role="status" className="mt-3 text-sm font-semibold">{msg}</p>}

      <p className="mt-4 text-xs text-ink/55">Telegram group alerts: <b>{telegramConfigured ? 'connected' : 'not connected yet'}</b>.</p>
    </section>
  );
}
