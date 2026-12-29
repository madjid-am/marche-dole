import { estUuid } from "@/lib/catalogue";
import { DEMO } from "@/lib/config";
import { anonyme } from "@/lib/supabase";

export async function POST(req: Request) {
  if (!DEMO) {
    const e = await req.json().catch(() => null);
    if (e && typeof e.type === "string") {
      await anonyme().rpc("enregistrer_evenement", {
        p_type: e.type, p_boutique: estUuid(e.boutique) ? e.boutique : null, p_produit: estUuid(e.produit) ? e.produit : null,
      });
    }
  }
  return new Response(null, { status: 204 });
}
