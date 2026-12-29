/* eslint-disable @next/next/no-img-element */
import { redirect } from "next/navigation";
import { CircleCheck, CircleX, Clock, Eye, Pencil, PhoneCall, Plus, QrCode, ShieldCheck, Store } from "lucide-react";
import { Envoyer } from "@/components/formulaires";
import { changerDisponibilite, deconnexion } from "@/lib/actions-commercant";
import { prixFCFA, urlPhoto } from "@/lib/format";
import { langue } from "@/lib/langue";
import { exigerCommercant } from "@/lib/supabase";
import { textesPrives } from "@/lib/textes-prives";

type Ligne = { id: string; nom: string; prix: number | null; disponible: boolean; masque: boolean; photo: string | null };

export default async function MaBoutique() {
  const [{ l }, { sb, boutique: b, admin }] = await Promise.all([langue(), exigerCommercant()]);
  const t = textesPrives[l];
  if (!b && !admin) redirect("/commercant/boutique");
  const [{ data: produits }, { data: stats }] = b ? await Promise.all([
    sb.from("catalogue").select("id,nom,prix,disponible,masque,photo").eq("boutique_id", b.id).order("cree_le", { ascending: false }).returns<Ligne[]>(),
    sb.rpc("stats_boutique", { p_boutique: b.id }).returns<{ produit_id: string | null; vues: number; contacts: number }[]>(),
  ]) : [{ data: [] }, { data: [] }];
  const s = Array.isArray(stats) ? stats : [];
  const total = (k: "vues" | "contacts") => s.reduce((n, x) => n + x[k], 0);
  const secondaire = "bouton border-2 border-sable bg-white text-indigo";
  return (
    <div className="grid gap-6">
      {admin && <a href="/admin" className="bouton bg-indigo-nuit text-white"><ShieldCheck size={24} aria-hidden />{t.admin}</a>}
      {!b ? <a href="/commercant/boutique" className="bouton bg-terre text-white"><Store size={24} aria-hidden />{t.creerBoutique}</a> : <>
        <header className="flex items-center gap-4">
          <img src={urlPhoto(b.photo, true)} alt="" className="arche h-24 w-21 shrink-0 object-cover" />
          <div><h1 className="text-2xl font-bold">{b.nom}</h1>
            <p className={`mt-1 flex items-center gap-1.5 font-bold ${b.statut === "validee" ? "text-feuille" : b.statut === "suspendue" ? "text-terre" : "text-indigo"}`}>
              {b.statut === "validee" ? <CircleCheck size={22} aria-hidden /> : b.statut === "suspendue" ? <CircleX size={22} aria-hidden /> : <Clock size={22} aria-hidden />}{t.etats[b.statut]}</p></div>
        </header>
        {t.etatAide[b.statut] && <p className="rounded-2xl bg-ocre-clair p-4">{t.etatAide[b.statut]}</p>}
        <a href="/commercant/produits/nouveau" className="bouton min-h-16! bg-terre text-xl text-white"><Plus size={30} strokeWidth={3} aria-hidden />{t.ajouter}</a>
        <div className="grid grid-cols-2 gap-3">
          <a href="/commercant/boutique" className={secondaire}><Pencil size={22} aria-hidden />{t.modifier}</a>
          {b.statut === "validee" && <><a href={`/boutique/${b.slug}/affiche`} className={secondaire}><QrCode size={22} aria-hidden />{t.affiche}</a>
            <a href={`/boutique/${b.slug}`} className={`${secondaire} col-span-2`}><Eye size={22} aria-hidden />{t.voirVitrine}</a></>}
        </div>
        <section className="rounded-2xl border-2 border-sable bg-white p-4"><h2 className="text-ombre">{t.trenteJours}</h2>
          <dl className="mt-1 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3"><Eye size={34} className="text-terre" aria-hidden /><div><dd className="text-3xl font-bold leading-none">{total("vues")}</dd><dt>{t.vues}</dt></div></div>
            <div className="flex items-center gap-3"><PhoneCall size={32} className="text-terre" aria-hidden /><div><dd className="text-3xl font-bold leading-none">{total("contacts")}</dd><dt>{t.contacts}</dt></div></div>
          </dl></section>
        <section><h2 className="mb-3 text-xl font-bold">{t.mesProduits}</h2>
          {!produits?.length && <p className="text-ombre">{t.aucunProduit}</p>}
          <ul className="grid gap-3">{produits?.map((p) => { const x = s.find((y) => y.produit_id === p.id); return (
            <li key={p.id} className="rounded-2xl border-2 border-sable bg-white p-3">
              <div className="flex gap-3"><img src={urlPhoto(p.photo, true)} alt="" loading="lazy" className={`size-20 shrink-0 rounded-xl object-cover ${p.disponible ? "" : "grayscale"}`} />
                <div className="min-w-0"><p className="font-bold leading-tight">{p.nom}</p><p className="text-indigo">{p.prix === null ? t.aDiscuter : prixFCFA(p.prix)}</p>
                  <p className="flex items-center gap-3 text-sm text-ombre"><span className="flex items-center gap-1"><Eye size={16} aria-label={t.vues} />{x?.vues ?? 0}</span><span className="flex items-center gap-1"><PhoneCall size={15} aria-label={t.contacts} />{x?.contacts ?? 0}</span>
                    {!p.disponible && <b className="text-terre">{t.epuise}</b>}</p>{p.masque && <p className="text-sm font-bold text-terre">{t.masque}</p>}</div></div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <a href={`/commercant/produits/${p.id}`} className="bouton min-h-12! bg-indigo-clair px-2! text-base text-indigo"><Pencil size={20} aria-hidden />{t.modifier}</a>
                <form action={changerDisponibilite} className="grid"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="disponible" value={p.disponible ? "0" : "1"} />
                  <Envoyer attente="…" className={`min-h-12! px-2! text-base ${p.disponible ? "bg-terre-clair text-terre-nuit" : "bg-feuille text-white"}`}>{p.disponible ? t.marquerEpuise : t.remettre}</Envoyer></form>
              </div>
            </li>); })}</ul></section>
      </>}
      <form action={deconnexion} className="grid"><button className="min-h-12 text-ombre underline underline-offset-4">{t.deconnexion}</button></form>
    </div>
  );
}
