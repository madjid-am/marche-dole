import { estUuid, parIdentifiants, referentiel } from "@/lib/catalogue";
import { favoriBoutique, favoriProduit } from "@/lib/favori";
import { langue } from "@/lib/langue";
import { session } from "@/lib/supabase";

const ids = (v: unknown) => (Array.isArray(v) ? v.filter(estUuid).slice(0, 100) : []);

/** Rafraîchit les favoris du téléphone et, si la personne est connectée, les garde sur son compte. */
export async function POST(req: Request) {
  const c = await req.json().catch(() => ({}));
  let produits = ids(c.produits), boutiques = ids(c.boutiques);
  const retires = ids(c.retires);
  const s = await session();
  if (s) {
    if (retires.length) {
      const l = retires.join(",");
      await s.sb.from("favoris").delete().or(`produit_id.in.(${l}),boutique_id.in.(${l})`);
    }
    // Un par un : un favori supprimé entre-temps ne doit pas bloquer les autres.
    const { data: deja } = await s.sb.from("favoris").select("produit_id, boutique_id").limit(200);
    const connus = new Set((deja ?? []).map((f) => f.produit_id ?? f.boutique_id));
    await Promise.all([
      ...produits.filter((id) => !connus.has(id)).map((id) => s.sb.from("favoris").insert({ produit_id: id })),
      ...boutiques.filter((id) => !connus.has(id)).map((id) => s.sb.from("favoris").insert({ boutique_id: id })),
    ]);
    produits = [...new Set([...produits, ...(deja ?? []).flatMap((f) => f.produit_id ?? [])])];
    boutiques = [...new Set([...boutiques, ...(deja ?? []).flatMap((f) => f.boutique_id ?? [])])];
  }
  const [r, { categories }, { l, t }] = await Promise.all([parIdentifiants(produits, boutiques), referentiel(), langue()]);
  return Response.json([
    ...r.produits.map((p) => favoriProduit(p, t)),
    ...r.boutiques.map((b) => favoriBoutique(b, categories, l)),
  ]);
}
