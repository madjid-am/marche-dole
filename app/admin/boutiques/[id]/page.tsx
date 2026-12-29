/* eslint-disable @next/next/no-img-element */
import { notFound } from "next/navigation";
import { Envoyer, Supprimer } from "@/components/formulaires";
import { masquerProduit, reglerBoutique, supprimerBoutique } from "@/lib/actions-admin";
import { estUuid, referentiel } from "@/lib/catalogue";
import { nomDe, prixFCFA, telLisible, urlPhoto } from "@/lib/format";
import { langue } from "@/lib/langue";
import { exigerAdmin } from "@/lib/supabase";
import { textesPrives } from "@/lib/textes-prives";
import type { Boutique, CarteP } from "@/lib/types";

export default async function DetailBoutique({ params }: { params: Promise<{ id: string }> }) {
  const [{ sb }, { l }, { id }] = await Promise.all([exigerAdmin(), langue(), params]);
  if (!estUuid(id)) notFound();
  const t = textesPrives[l];
  const [{ data }, { data: produits }, { categories, zones }] = await Promise.all([
    sb.from("boutiques").select("*").eq("id", id).maybeSingle(),
    sb.from("catalogue").select("*").eq("boutique_id", id).order("cree_le", { ascending: false }).returns<(CarteP & { masque: boolean })[]>(), referentiel()]);
  if (!data) notFound();
  const b = data as Boutique;
  const regler = (reglage: string, nom: string, classe = "border-2 border-sable bg-white text-indigo") =>
    <form action={reglerBoutique} className="grid"><input type="hidden" name="id" value={b.id} /><input type="hidden" name="reglage" value={reglage} /><Envoyer attente="…" className={classe}>{nom}</Envoyer></form>;
  const infos = [[t.telephone, telLisible(b.telephone)], ["WhatsApp", b.whatsapp && telLisible(b.whatsapp)], [t.categorie, nomDe(categories.find((c) => c.id === b.categorie_id), l)],
    [t.zone, nomDe(zones.find((z) => z.id === b.zone_id), l)], [t.allee, b.allee], [t.numero, b.numero], [t.repere, b.repere]].filter(([, v]) => v);
  return (
    <div className="grid gap-5">
      <header className="flex items-center gap-4"><img src={urlPhoto(b.photo, true)} alt="" className="arche h-28 w-24 shrink-0 object-cover" />
        <div><h1 className="text-2xl font-bold">{b.nom}</h1><p className={`font-bold ${b.statut === "validee" ? "text-feuille" : "text-terre"}`}>{t.etats[b.statut]}</p></div></header>
      <p className="wrap-break-word">{b.description}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">{infos.map(([k, v]) => <div key={k} className="contents"><dt className="text-ombre">{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
      <div className="grid gap-3 sm:grid-cols-2">
        {b.statut !== "validee" && regler("statut:validee", b.statut === "suspendue" ? t.remettreB : t.validerB, "bg-feuille text-white")}
        {b.statut !== "suspendue" && regler("statut:suspendue", t.suspendre, "bg-terre-clair text-terre-nuit")}
        {regler(`verifiee:${b.verifiee ? 0 : 1}`, b.verifiee ? t.retirerVerif : t.verifier)}{regler(`vedette:${b.vedette ? 0 : 1}`, b.vedette ? t.retirerVedette : t.mettreVedette)}
        {b.statut === "validee" && <a href={`/boutique/${b.slug}`} className="bouton border-2 border-sable bg-white text-indigo sm:col-span-2">{t.voirVitrine}</a>}
      </div>
      <section><h2 className="mb-3 text-xl font-bold">{t.produits} ({produits?.length ?? 0})</h2>
        <ul className="grid gap-2">{produits?.map((p) => <li key={p.id} className="flex items-center gap-3 rounded-2xl border-2 border-sable bg-white p-2">
          <img src={urlPhoto(p.photo, true)} alt="" loading="lazy" className={`size-16 shrink-0 rounded-xl object-cover ${p.masque ? "opacity-40" : ""}`} />
          <span className="min-w-0 flex-1 leading-tight"><b>{p.nom}</b><br />{p.prix === null ? t.aDiscuter : prixFCFA(p.prix)}</span>
          <form action={masquerProduit}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="masque" value={p.masque ? "0" : "1"} /><Envoyer attente="…" className="min-h-12! bg-indigo-clair text-indigo">{p.masque ? t.afficher : t.masquer}</Envoyer></form></li>)}</ul></section>
      <Supprimer id={b.id} action={supprimerBoutique} l={l} />
    </div>
  );
}
