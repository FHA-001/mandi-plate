import { runPurge } from '@/lib/purge';

export const dynamic = 'force-dynamic';

// Called once a day by Vercel Cron (see vercel.json). Vercel sends "Authorization: Bearer <CRON_SECRET>".
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Unauthorized', { status: 401 });
  try { return Response.json(await runPurge()); } catch { return new Response('Failed', { status: 500 }); }
}
