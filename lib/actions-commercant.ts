"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { estUuid } from "./catalogue";
import { DEMO, MAX_PHOTOS } from "./config";
import { effacerPhotos, envoyerPhoto } from "./fichiers";
import { lireTelephone } from "./format";
import { normaliser } from "./recherche";
import { connecte, session } from "./supabase";
import type { CleErreur } from "./textes-prives";

export type Etat = { erreur?: CleErreur; tel?: string };
const texte = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

export async function envoyerCode(_: Etat, f: FormData): Promise<Etat> {
  const tel = lireTelephone(texte(f, "tel", 30));
  if (!tel || DEMO) return { erreur: "e_tel" };
  const { error } = await (await connecte()).auth.signInWithOtp({ phone: tel });
  return error ? { erreur: "e_sms" } : { tel };
}

export async function verifierCode(avant: Etat, f: FormData): Promise<Etat> {
  const tel = lireTelephone(texte(f, "tel", 30));
  if (!tel || DEMO) return { erreur: "e_tel" };
  const { error } = await (await connecte()).auth.verifyOtp({ phone: tel, token: texte(f, "code", 10).replace(/\D/g, ""), type: "sms" });
  if (error) return { ...avant, tel, erreur: "e_code" };
  redirect("/commercant");
}

export async function deconnexion() {
  if (!DEMO) await (await connecte()).auth.signOut({ scope: "local" });
  redirect("/");
}

export async function enregistrerBoutique(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s) return { erreur: "e_session" };
  const nom = texte(f, "nom", 60), jours = f.getAll("jours").map(Number).filter((j) => j >= 1 && j <= 7).sort();
  const telephone = lireTelephone(texte(f, "telephone", 30));
  const autre = texte(f, "whatsapp", 30), whatsapp = autre ? lireTelephone(autre) : telephone;
  const ouvre = texte(f, "ouvre", 5), ferme = texte(f, "ferme", 5);
  const categorie_id = Number(f.get("categorie")), zone_id = Number(f.get("zone"));
  if (nom.length < 2) return { erreur: "e_nom" };
  if (!categorie_id) return { erreur: "e_categorie" };
  if (!zone_id) return { erreur: "e_zone" };
  if (!telephone || !whatsapp) return { erreur: "e_tel" };
  if (!jours.length) return { erreur: "e_jours" };
  if (!/^\d\d:\d\d$/.test(ouvre) || !/^\d\d:\d\d$/.test(ferme) || ferme <= ouvre) return { erreur: "e_heures" };

  const { data: actuelle } = await s.sb.from("boutiques").select("id, photo").eq("proprietaire_id", s.id).maybeSingle();
  const [photo] = f.getAll("photos"), [mini] = f.getAll("minis");
  let chemin: string | null = null;
  if (photo) {
    chemin = await envoyerPhoto(s.sb, s.id, photo, mini);
    if (!chemin) return { erreur: "e_photo" };
  }
  const champs = {
    nom, description: texte(f, "description", 600), categorie_id, zone_id, telephone, whatsapp, jours, ouvre, ferme,
    allee: texte(f, "allee", 40) || null, numero: texte(f, "numero", 20) || null, repere: texte(f, "repere", 120) || null,
    ...(chemin ? { photo: chemin } : {}),
  };
  let ok: boolean;
  if (actuelle) ok = !(await s.sb.from("boutiques").update(champs).eq("id", actuelle.id)).error;
  else {
    const base = normaliser(nom).replace(/ /g, "-").slice(0, 48) || "boutique";
    const creer = (slug: string) => s.sb.from("boutiques").insert({ ...champs, slug, proprietaire_id: s.id });
    // L'adresse est définitive : elle sera imprimée dans le QR code.
    let r = await creer(base);
    if (r.error?.code === "23505") r = await creer(`${base}-${crypto.randomUUID().slice(0, 5)}`);
    ok = !r.error;
  }
  if (!ok) { await effacerPhotos(s.sb, [chemin]); return { erreur: "e_serveur" }; }
  if (chemin && actuelle) await effacerPhotos(s.sb, [actuelle.photo]);
  updateTag("catalogue");
  redirect("/commercant");
}

export async function enregistrerProduit(_: Etat, f: FormData): Promise<Etat> {
  const s = await session();
  if (!s) return { erreur: "e_session" };
  const { data: b } = await s.sb.from("boutiques").select("id").eq("proprietaire_id", s.id).maybeSingle();
  if (!b) return { erreur: "e_session" };
  const id = texte(f, "id", 36), nom = texte(f, "nom", 80), categorie_id = Number(f.get("categorie"));
  const discuter = f.get("discuter") === "1", prix = discuter ? null : Number(texte(f, "prix", 15).replace(/\D/g, ""));
  if (nom.length < 2) return { erreur: "e_nom" };
  if (prix !== null && !(prix >= 1 && prix <= 1e9)) return { erreur: "e_prix" };
  if (!categorie_id) return { erreur: "e_categorie" };

  const { data: deja } = estUuid(id)
    ? await s.sb.from("photos").select("id, chemin, ordre, produits!inner(boutique_id)").eq("produit_id", id).eq("produits.boutique_id", b.id)
    : { data: [] };
  const enlever = new Set(f.getAll("enlever").map(String));
  const partent = (deja ?? []).filter((p) => enlever.has(p.id)), restent = (deja ?? []).filter((p) => !enlever.has(p.id));

  const minis = f.getAll("minis");
  const envois = await Promise.all(f.getAll("photos").slice(0, MAX_PHOTOS - restent.length).map((p, i) => envoyerPhoto(s.sb, s.id, p, minis[i])));
  if (envois.includes(null)) { await effacerPhotos(s.sb, envois); return { erreur: "e_photo" }; }

  const champs = { nom, prix, categorie_id, description: texte(f, "description", 800), mots_cles: texte(f, "mots_cles", 200) };
  const r = estUuid(id)
    ? await s.sb.from("produits").update(champs).eq("id", id).eq("boutique_id", b.id).select("id").maybeSingle()
    : await s.sb.from("produits").insert({ ...champs, boutique_id: b.id }).select("id").single();
  if (r.error || !r.data) { await effacerPhotos(s.sb, envois); return { erreur: "e_serveur" }; }

  const produit_id = r.data.id;
  const ordre = Math.max(-1, ...restent.map((p) => p.ordre)) + 1;
  if (envois.length) {
    const { error } = await s.sb.from("photos").insert(envois.map((chemin, i) => ({ produit_id, chemin, ordre: ordre + i })));
    if (error) { await effacerPhotos(s.sb, envois); return { erreur: "e_photo" }; }
  }
  if (partent.length) {
    await s.sb.from("photos").delete().in("id", partent.map((p) => p.id));
    await effacerPhotos(s.sb, partent.map((p) => p.chemin));
  }
  updateTag("catalogue");
  redirect("/commercant");
}

export async function changerDisponibilite(f: FormData) {
  const s = await session();
  if (!s) redirect("/commercant/connexion");
  const { error } = await s.sb.from("produits").update({ disponible: f.get("disponible") === "1" }).eq("id", String(f.get("id")));
  if (error) throw new Error("enregistrement impossible");
  updateTag("catalogue");
}

export async function supprimerProduit(f: FormData) {
  const s = await session();
  if (!s) redirect("/commercant/connexion");
  const id = String(f.get("id"));
  const { data: photos } = await s.sb.from("photos").select("chemin").eq("produit_id", id);
  const { data, error } = await s.sb.from("produits").delete().eq("id", id).select("id");
  if (error) throw new Error("suppression impossible");
  if (data.length) await effacerPhotos(s.sb, (photos ?? []).map((p) => p.chemin));
  updateTag("catalogue");
  redirect("/commercant");
}
