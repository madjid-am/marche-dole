import { notFound, redirect } from "next/navigation";
import { FormProduit } from "@/components/formulaires";
import { estUuid, referentiel } from "@/lib/catalogue";
import { langue } from "@/lib/langue";
import { exigerCommercant } from "@/lib/supabase";
import { textesPrives } from "@/lib/textes-prives";
import type { Produit } from "@/lib/types";

/** /commercant/produits/nouveau, ou /commercant/produits/<identifiant> */
export default async function EditerProduit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { sb, boutique } = await exigerCommercant();
  if (!boutique) redirect("/commercant/boutique");
  let produit: Produit | undefined;
  if (id !== "nouveau") {
    if (!estUuid(id)) notFound();
    const { data } = await sb.from("produits").select("*, photos(id,chemin,ordre)").eq("id", id).eq("boutique_id", boutique.id).order("ordre", { referencedTable: "photos" }).maybeSingle();
    if (!data) notFound();
    produit = data;
  }
  const [{ l }, { categories }] = await Promise.all([langue(), referentiel()]);
  const t = textesPrives[l];
  return (<><h1 className="mb-5 text-2xl font-bold">{produit ? t.modifierProduit : t.ajouter}</h1>
    <FormProduit l={l} categories={categories} produit={produit} categorieParDefaut={boutique.categorie_id} /></>);
}
