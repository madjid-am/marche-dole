import "server-only";
import { cache } from "react";
import exemples from "@/donnees/exemples.json";
import referentielDemo from "@/donnees/referentiel.json";
import { DEMO, PAR_PAGE } from "./config";
import { chercher } from "./recherche";
import { lecture } from "./supabase";
import type { Boutique, CarteP, Categorie, Filtres, Produit, Zone } from "./types";

// Toutes les lectures du visiteur passent par ce fichier.

const boutiquesDemo = exemples.boutiques as Boutique[];
const produitsDemo = exemples.produits;
const carteDemo = (p: (typeof produitsDemo)[number]): CarteP => {
  const b = boutiquesDemo.find((x) => x.id === p.boutique_id)!;
  return { id: p.id, nom: p.nom, prix: p.prix, disponible: p.disponible, exemple: p.exemple, photo: p.photo,
    boutique_nom: b.nom, boutique_slug: b.slug, verifiee: b.verifiee, zone_id: b.zone_id, categorie_id: p.categorie_id };
};
const recents = [...produitsDemo].sort((a, b) => b.cree_le.localeCompare(a.cree_le));

function lire<T>({ data, error }: { data: unknown; error: { message: string } | null }): T {
  if (error) throw new Error(`Supabase : ${error.message}`);
  return data as T;
}

const CARTE = "id,nom,prix,disponible,exemple,photo,boutique_nom,boutique_slug,verifiee,zone_id,categorie_id";

export const referentiel = cache(async (): Promise<{ categories: Categorie[]; zones: Zone[] }> => {
  if (DEMO) return referentielDemo;
  const sb = lecture();
  const [c, z] = await Promise.all([sb.from("categories").select("*").order("ordre"), sb.from("zones").select("*").order("ordre")]);
  return { categories: lire(c), zones: lire(z) };
});

export async function accueil(): Promise<{ vedettes: Boutique[]; nouveautes: CarteP[] }> {
  if (DEMO) return { vedettes: boutiquesDemo.filter((b) => b.vedette), nouveautes: recents.slice(0, 8).map(carteDemo) };
  const sb = lecture();
  const [b, p] = await Promise.all([
    sb.from("boutiques").select("*").eq("statut", "validee").eq("vedette", true).order("cree_le", { ascending: false }).limit(8),
    sb.from("catalogue").select(CARTE).order("cree_le", { ascending: false }).limit(8),
  ]);
  return { vedettes: lire(b), nouveautes: lire(p) };
}

/** Demande un élément de plus que la page pour savoir s'il en reste. */
const couper = <T,>(l: T[]) => ({ liste: l.slice(0, PAR_PAGE), encore: l.length > PAR_PAGE });

export async function chercherProduits(f: Filtres) {
  const debut = (f.page - 1) * PAR_PAGE;
  if (DEMO) {
    const cats = referentielDemo.categories;
    const base = recents.filter((p) =>
      (!f.categorie || p.categorie_id === f.categorie) &&
      (!f.zone || boutiquesDemo.find((b) => b.id === p.boutique_id)!.zone_id === f.zone) &&
      (f.min === undefined || (p.prix !== null && p.prix >= f.min)) &&
      (f.max === undefined || (p.prix !== null && p.prix <= f.max)) && (!f.dispo || p.disponible))
      .sort((a, b) => Number(b.disponible) - Number(a.disponible));
    const l = chercher(base, f.q, (p) => `${p.nom} ${p.mots_cles}`, (p) => {
      const c = cats.find((x) => x.id === p.categorie_id)!;
      return `${boutiquesDemo.find((b) => b.id === p.boutique_id)!.nom} ${c.nom_fr} ${c.nom_ha}`;
    });
    return couper(l.slice(debut, debut + PAR_PAGE + 1).map(carteDemo));
  }
  return couper(lire<CarteP[]>(await lecture().rpc("rechercher_produits", {
    q: f.q, p_categorie: f.categorie, p_zone: f.zone, p_min: f.min, p_max: f.max, p_dispo: f.dispo,
    p_limite: PAR_PAGE + 1, p_debut: debut,
  }, { get: true }).select(CARTE)));
}

export async function chercherBoutiques(f: Filtres) {
  const debut = (f.page - 1) * PAR_PAGE;
  if (DEMO) {
    const cats = referentielDemo.categories;
    const base = boutiquesDemo.filter((b) => (!f.categorie || b.categorie_id === f.categorie) && (!f.zone || b.zone_id === f.zone));
    return couper(chercher(base, f.q, (b) => b.nom, (b) => {
      const c = cats.find((x) => x.id === b.categorie_id)!;
      return `${c.nom_fr} ${c.nom_ha}`;
    }).slice(debut, debut + PAR_PAGE + 1));
  }
  return couper(lire<Boutique[]>(await lecture().rpc("rechercher_boutiques", {
    q: f.q, p_categorie: f.categorie, p_zone: f.zone, p_limite: PAR_PAGE + 1, p_debut: debut,
  }, { get: true })));
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const estUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

export const lireProduit = cache(async (id: string): Promise<(Produit & { boutique: Boutique }) | null> => {
  if (!estUuid(id)) return null;
  if (DEMO) {
    const p = produitsDemo.find((x) => x.id === id);
    return p ? { ...p, masque: false, photos: [{ id: "1", chemin: p.photo, ordre: 0 }], boutique: boutiquesDemo.find((b) => b.id === p.boutique_id)! } : null;
  }
  return lire(await lecture().from("produits").select("*, photos(id,chemin,ordre), boutique:boutiques(*)").eq("id", id)
    .order("ordre", { referencedTable: "photos" }).maybeSingle());
});

export const lireBoutique = cache(async (slug: string): Promise<Boutique | null> => {
  if (DEMO) return boutiquesDemo.find((b) => b.slug === slug) ?? null;
  return lire(await lecture().from("boutiques").select("*").eq("slug", slug).maybeSingle());
});

export async function produitsDe(boutique: Boutique, limite = 200): Promise<CarteP[]> {
  if (DEMO) return produitsDemo.filter((p) => p.boutique_id === boutique.id).slice(0, limite).map(carteDemo);
  return lire(await lecture().from("catalogue").select(CARTE).eq("boutique_id", boutique.id)
    .order("disponible", { ascending: false }).order("cree_le", { ascending: false }).limit(limite));
}

export async function parIdentifiants(produits: string[], boutiques: string[]): Promise<{ produits: CarteP[]; boutiques: Boutique[] }> {
  if (DEMO) return { produits: produitsDemo.filter((p) => produits.includes(p.id)).map(carteDemo), boutiques: boutiquesDemo.filter((b) => boutiques.includes(b.id)) };
  const sb = lecture();
  const [p, b] = await Promise.all([
    produits.length ? sb.from("catalogue").select(CARTE).in("id", produits) : { data: [], error: null },
    boutiques.length ? sb.from("boutiques").select("*").in("id", boutiques) : { data: [], error: null },
  ]);
  return { produits: lire(p), boutiques: lire(b) };
}
