import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Runs only for /admin (see config), so public pages stay static.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
      },
    },
  });
  // Keep nothing between createServerClient and getClaims: it refreshes the session cookies.
  const { data } = await supabase.auth.getClaims();
  const isAdmin = data?.claims.app_metadata?.role === "admin";
  const onLogin = request.nextUrl.pathname === "/admin/masuk";

  if (!isAdmin && !onLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/masuk";
    url.search = `?next=${encodeURIComponent(request.nextUrl.pathname)}`;
    return redirectKeepingCookies(url, response);
  }
  if (isAdmin && onLogin) return redirectKeepingCookies(new URL("/admin", request.url), response);
  return response;
}

function redirectKeepingCookies(url: URL, from: NextResponse) {
  const redirect = NextResponse.redirect(url);
  for (const cookie of from.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = { matcher: ["/admin/:path*"] };
