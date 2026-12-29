import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { DEMO, SUPABASE_CLE, SUPABASE_URL } from "@/lib/config";

/** Renouvelle la session avant les pages privées. Les droits sont vérifiés par les pages et par la base. */
export async function proxy(req: NextRequest) {
  let rep = NextResponse.next({ request: req });
  if (DEMO) return rep;
  const sb = createServerClient(SUPABASE_URL, SUPABASE_CLE, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: req.nextUrl.protocol === "https:" },
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (liste) => {
        liste.forEach(({ name, value }) => req.cookies.set(name, value));
        rep = NextResponse.next({ request: req });
        liste.forEach(({ name, value, options }) => rep.cookies.set(name, value, options));
      },
    },
  });
  await sb.auth.getSession();
  return rep;
}

export const config = { matcher: ["/commercant/:path*", "/admin/:path*", "/api/favoris"] };
