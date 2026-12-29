"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { effacerPhotos } from "./fichiers";
import { exigerAdmin } from "./supabase";
import type { Etat } from "./actions-commercant";

const verifier = (r: { error: unknown }) => { if (r.error) throw new Error("enregistrement impossible"); updateTag("catalogue"); };

export async function reglerBoutique(f: FormData) {
  const { sb } = await exigerAdmin();
  const [champ, valeur] = String(f.get("reglage")).split(":");
  const change = champ === "statut" && ["validee", "suspendue"].includes(valeur) ? { statut: valeur }
    : champ === "verifiee" || champ === "vedette" ? { [champ]: valeur === "1" } : null;
  if (change) verifier(await sb.from("boutiques").update(change).eq("id", String(f.get("id"))));
}

async function retirerBoutiques(sb: SupabaseClient, colonne: "id" | "exemple", valeur: string | boolean) {
  const { data } = await sb.from("boutiques").select("photo, produits(photos(chemin))").eq(colonne, valeur);
  verifier(await sb.from("boutiques").delete().eq(colonne, valeur));
  await effacerPhotos(sb, (data ?? []).flatMap((b) => [b.photo, ...b.produits.flatMap((p) => p.photos.map((x) => x.chemin))]));
}

export async function supprimerBoutique(f: FormData) {
  const { sb } = await exigerAdmin();
  await retirerBoutiques(sb, "id", String(f.get("id")));
  redirect("/admin/boutiques");
}

export async function supprimerExemples() {
  const { sb } = await exigerAdmin();
  await retirerBoutiques(sb, "exemple", true);
}

export async function masquerProduit(f: FormData) {
  const { sb } = await exigerAdmin();
  verifier(await sb.from("produits").update({ masque: f.get("masque") === "1" }).eq("id", String(f.get("id"))));
}

export async function traiterSignalement(f: FormData) {
  const { sb } = await exigerAdmin();
  verifier(await sb.from("signalements").update({ statut: "traite" }).eq("id", Number(f.get("id"))));
}

export async function enregistrerReference(_: Etat, f: FormData): Promise<Etat> {
  const { sb } = await exigerAdmin();
  const table = f.get("table") === "zones" ? "zones" : "categories", id = Number(f.get("id"));
  if (f.get("supprimer")) {
    const { error } = await sb.from(table).delete().eq("id", id);
    if (error) return { erreur: error.code === "23503" ? "utilisee" : "e_serveur" };
  } else {
    const nom_fr = String(f.get("nom_fr") ?? "").trim(), nom_ha = String(f.get("nom_ha") ?? "").trim() || nom_fr;
    if (nom_fr.length < 2 || nom_ha.length < 2) return { erreur: "e_nom" };
    const champs = { nom_fr, nom_ha, ordre: Number(f.get("ordre")) || 0, ...(table === "categories" ? { icone: String(f.get("icone")).replace(/[^a-z]/g, "") } : {}) };
    const { error } = id ? await sb.from(table).update(champs).eq("id", id) : await sb.from(table).insert(champs);
    if (error) return { erreur: "e_serveur" };
  }
  updateTag("catalogue");
  return {};
}
