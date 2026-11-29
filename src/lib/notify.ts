import 'server-only';
import webpush from 'web-push';
import { createAdminClient } from './supabase/admin';

export type StaffMessage = { title: string; body: string; url: string; tag?: string };

let ready: boolean | null = null;
function pushReady() {
  if (ready !== null) return ready;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return (ready = false);
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', pub, priv);
  return (ready = true);
}

/** Phone/tablet notifications to every active staff device. Returns how many devices were reached. */
export async function sendPush(m: StaffMessage): Promise<number> {
  if (!pushReady()) return 0;
  const sb = createAdminClient();
  const { data } = await sb.from('push_subscriptions').select('id,endpoint,p256dh,auth,profiles!inner(is_active)').eq('profiles.is_active', true);
  const payload = JSON.stringify({ title: m.title, body: m.body, url: m.url, tag: m.tag });
  let ok = 0; const dead: string[] = [];
  await Promise.all((data ?? []).map(async (s: { id: string; endpoint: string; p256dh: string; auth: string }) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 3600, urgency: 'high' });
      ok++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) dead.push(s.id); // device unsubscribed: clean up
    }
  }));
  if (dead.length) await sb.from('push_subscriptions').delete().in('id', dead);
  return ok;
}

/** Message to the staff Telegram group. No customer name/phone is ever sent. */
export async function sendTelegram(m: StaffMessage): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return false;
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? '';
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text: `${m.title}\n${m.body}\n${base}${m.url}`, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(6000),
    });
    return r.ok;
  } catch { return false; }
}

export async function notifyStaff(m: StaffMessage) {
  const [p, t] = await Promise.allSettled([sendPush(m), sendTelegram(m)]);
  return { push: p.status === 'fulfilled' ? p.value : 0, telegram: t.status === 'fulfilled' ? t.value : false };
}
