import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

type CookieToSet = { name: string; value: string; options: CookieOptions };
const AUTH_PAGES = ['/login', '/signup', '/forgot-password'];

export async function updateSession(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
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

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;

  if (!user && path.startsWith('/dashboard')) {
    const u = request.nextUrl.clone();
    u.pathname = '/login';
    u.search = `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(u);
  }
  if (user && AUTH_PAGES.includes(path)) {
    const u = request.nextUrl.clone();
    u.pathname = '/dashboard';
    u.search = '';
    return NextResponse.redirect(u);
  }
  return response;
}
