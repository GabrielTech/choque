import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(lista: { name: string; value: string; options: CookieOptions }[]) {
          lista.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          lista.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, { ...options, httpOnly: true, sameSite: "lax" })
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = (process.env.ADMIN_EMAIL ?? "").toLowerCase();
  const ehAdmin = !!user && !!admin && user.email?.toLowerCase() === admin;
  const noLogin = req.nextUrl.pathname === "/admin/login";

  if (!ehAdmin && !noLogin) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }
  if (ehAdmin && noLogin) {
    return NextResponse.redirect(new URL("/admin", req.url));
  }
  return res;
}

export const config = { matcher: ["/admin/:path*"] };
