# The Mandi Plate: Ordering & Pickup Platform

Phase 3: public site + staff admin (login, menu, categories, photo/video upload, settings, staff roles).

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
