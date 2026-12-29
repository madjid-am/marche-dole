import { NextResponse, type NextRequest } from "next/server";

export function GET(req: NextRequest) {
  // Retour à la page d'origine, en n'en gardant que le chemin : jamais vers un autre site.
  let chemin = "/";
  try { const r = new URL(req.headers.get("referer") ?? ""); if (r.host === req.headers.get("host")) chemin = r.pathname + r.search; } catch { /* accueil */ }
  const rep = new NextResponse(null, { status: 303, headers: { Location: chemin.replace(/^\/{2,}/, "/") } });
  rep.cookies.set("langue", req.nextUrl.searchParams.get("l") === "ha" ? "ha" : "fr", { maxAge: 31536000, path: "/", sameSite: "lax" });
  return rep;
}
