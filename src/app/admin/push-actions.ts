'use server';
import { requireStaff } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { notifyStaff } from '@/lib/notify';

export async function savePushSubscription(sub: { endpoint?: string; keys?: Record<string, string> }, userAgent: string): Promise<{ ok: boolean; error?: string }> {
  const { user } = await requireStaff();
  const endpoint = sub?.endpoint, p256dh = sub?.keys?.p256dh, auth = sub?.keys?.auth;
  if (!endpoint || !p256dh || !auth || !/^https:\/\//.test(endpoint) || endpoint.length > 1000) return { ok: false, error: 'Invalid subscription.' };
  const { error } = await createAdminClient().from('push_subscriptions')
    .upsert({ user_id: user.id, endpoint, p256dh, auth, user_agent: (userAgent ?? '').slice(0, 300) }, { onConflict: 'endpoint' });
  return error ? { ok: false, error: 'Could not save. Is the secret key set?' } : { ok: true };
}

export async function removePushSubscription(endpoint: string) {
  const { user } = await requireStaff();
  if (!endpoint) return;
  await createAdminClient().from('push_subscriptions').delete().eq('endpoint', endpoint).eq('user_id', user.id);
}

export async function sendTestNotification() {
  await requireStaff();
  return notifyStaff({ title: '✅ Test alert', body: 'Notifications are working on this team.', url: '/admin/orders', tag: 'test' });
}
