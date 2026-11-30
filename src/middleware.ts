import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

type CookieToSet = { name: string; value: string; options: CookieOptions };

// Keeps the staff session fresh and sends signed-out visitors to the login page.
// Real permission checks (role, active) happen again on the server in src/lib/auth.ts.
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isLogin = request.nextUrl.pathname === '/admin/login';
  if (request.nextUrl.pathname === '/admin/manifest.webmanifest') return response; // must stay public for installing the app
  if (!url || !key) return isLogin ? response : NextResponse.redirect(new URL('/admin/login', request.url));

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list: CookieToSet[]) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // getSession reads the cookie (no network round trip) and refreshes an expired token. It is only a quick gate:
  // the real, verified permission check (role + active) happens on the server in requireStaff().
  const { data: { session } } = await supabase.auth.getSession();
  if (!session && !isLogin) return NextResponse.redirect(new URL('/admin/login', request.url));
  return response;
}

export const config = { matcher: ['/admin/:path*'] };
