# The Mandi Plate: Ordering & Pickup Platform

Phase 5-6: customer ordering (cart, checkout, bank-transfer payment page, receipt upload, order tracking) on top of the admin.

## 1. Run it locally
1. Install Node.js 20 or newer (https://nodejs.org).
2. Copy `.env.example` to `.env.local` and fill the values (see below).
3. `npm install`
4. `npm run dev` then open http://localhost:3000

## 2. Environment variables
Supabase Dashboard > Project Settings > API Keys:
- `NEXT_PUBLIC_SUPABASE_URL` = Project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = publishable key (`sb_publishable_...`). Safe for the browser.
  (If you used the older name `NEXT_PUBLIC_SUPABASE_ANON_KEY`, it still works.)
- `SUPABASE_SECRET_KEY` = secret key (`sb_secret_...`). KEEP PRIVATE. Never commit it. Not used until Phase 3.

If you see "permission denied for table", run `03_grants.sql` once in the Supabase SQL Editor.

## 3. Check the build
`npm run build`. If anything fails, send Claude the full error.

## Notes
- Colours: top of `src/app/globals.css` (confirm the exact brand yellow, then change `--sun`).
- Fonts: `src/app/layout.tsx` (Anton for headlines, Figtree for text).
- Copy/text: `src/config/content.ts`. Media paths: `src/config/media.ts`.
- Sample meals only show in development when the database has no meals. Never in production.

## Admin (Phase 3)
- Go to `/admin` and sign in with the admin user you created in Supabase.
- Menu seed: run `04_seed_menu.sql` once in the Supabase SQL Editor, then review prices in /admin/menu.
- Photos/videos upload from the meal form straight to the public `media` bucket (admins only).
- Needs `03_grants.sql` to have been run.

## Ordering (Phase 5-6)
- Needs `SUPABASE_SECRET_KEY` in `.env.local` AND in Vercel (server only, never share it).
- Customers: tap a dish > cart > /checkout > /order/MP-XXXXXXXX/pay (bank transfer) > upload receipt > "I've paid".
- Orders and receipts are stored in the `orders` table and the private `receipts` bucket (admin order screen comes in Phase 7).

## Staff orders (Phase 7) and app install (PWA)
- /admin/orders: live board (Supabase Realtime), sound alert, confirm/reject payment receipts, move orders through the kitchen.
- Staff can install it: Android Chrome > Install app; iPhone Safari > Share > Add to Home Screen.
- Closed-app push notifications are the next phase (needs VAPID keys).

## Phase 8: notifications, install prompt, legal pages, privacy cleanup
- Run `05_phase8.sql` once in Supabase.
- Staff alerts: Web Push (VAPID keys) + Telegram group. See `.env.example`.
- Customer "add to home screen" pop-up: src/components/InstallPrompt.tsx.
- /privacy and /terms: draft text. Have the owner (ideally a lawyer) review before launch.
- Privacy cleanup: runs daily via Vercel Cron (`vercel.json`, needs `CRON_SECRET`); retention time is set in Admin > Settings.
