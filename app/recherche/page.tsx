import type { Metadata } from "next";
import { SearchX, SlidersHorizontal, X } from "lucide-react";
import { ChampRecherche } from "@/components/barre-recherche";
import { CarteBoutique, GrilleProduits } from "@/components/cartes";
import { Entete } from "@/components/entete";
import { chercherBoutiques, chercherProduits, referentiel } from "@/lib/catalogue";
import { nomDe } from "@/lib/format";
import { langue } from "@/lib/langue";
import type { Filtres } from "@/lib/types";

export const metadata: Metadata = { title: "Recherche" };

export default async function Recherche({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const s = await searchParams;
  const un = (k: string) => { const v = s[k]; return (Array.isArray(v) ? v[0] : v) ?? ""; };
  const nombre = (k: string) => { const n = Number.parseInt(un(k).replace(/\s/g, ""), 10); return n > 0 && n <= 1e9 ? n : undefined; };
  const f: Filtres = { q: un("q").slice(0, 80), categorie: nombre("categorie"), zone: nombre("zone"), min: nombre("min"), max: nombre("max"), dispo: un("dispo") === "1", page: Math.min(nombre("page") ?? 1, 500) };
  const parBoutique = un("type") === "boutiques";
  const vide = { liste: [], encore: false };
  const [{ l, t }, { categories, zones }, produits, boutiques] = await Promise.all([
    langue(), referentiel(),
    parBoutique ? vide : chercherProduits(f),
    // Une recherche de produits propose aussi les boutiques dont le nom correspond.
    parBoutique || (f.q && f.page === 1) ? chercherBoutiques(f) : vide,
  ]);

  const lien = (change: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    const tout = { q: f.q, type: parBoutique ? "boutiques" : undefined, categorie: f.categorie, zone: f.zone, min: f.min, max: f.max, dispo: f.dispo ? 1 : undefined, ...change };
    for (const [k, v] of Object.entries(tout)) if (v) u.set(k, String(v));
    return `/recherche${u.size ? `?${u}` : ""}`;
  };
  const cat = categories.find((c) => c.id === f.categorie), zone = zones.find((z) => z.id === f.zone);
  const nbFiltres = [f.categorie, f.zone, f.min, f.max, f.dispo].filter(Boolean).length;
  const { encore } = parBoutique ? boutiques : produits;
  const rien = !produits.liste.length && !boutiques.liste.length;
  const puce = "inline-flex min-h-11 items-center gap-1.5 rounded-full bg-indigo-clair px-4 text-indigo font-bold leading-tight";
  const h1 = f.q ? t.resultatsPour(f.q) : cat ? nomDe(cat, l) : parBoutique ? t.boutiques : t.produits;

  return (
    <>
      <Entete retour="/" />
      <main className="mx-auto max-w-5xl px-4 pt-4">
        <form action="/recherche" className="grid gap-3">
          {parBoutique && <input type="hidden" name="type" value="boutiques" />}
          <ChampRecherche t={t} q={f.q} />
          <details className="rounded-2xl border-2 border-sable bg-white">
            <summary className="flex min-h-13 items-center gap-2 px-4 font-bold text-indigo"><SlidersHorizontal size={24} aria-hidden />{t.filtres}
              {nbFiltres > 0 && <span className="grid size-7 place-items-center rounded-full bg-terre text-sm text-white">{nbFiltres}</span>}</summary>
            <div className="grid gap-4 border-t-2 border-sable p-4 sm:grid-cols-2">
              <label className="grid gap-1 font-bold">{t.categories}
                <select name="categorie" defaultValue={f.categorie ?? ""} className="champ font-normal"><option value="">{t.toutes}</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{nomDe(c, l)}</option>)}</select></label>
              <label className="grid gap-1 font-bold">{t.zone}
                <select name="zone" defaultValue={f.zone ?? ""} className="champ font-normal"><option value="">{t.tousZones}</option>
                  {zones.map((z) => <option key={z.id} value={z.id}>{nomDe(z, l)}</option>)}</select></label>
              {!parBoutique && <>
                <fieldset><legend className="mb-1 font-bold">{t.prix}</legend><div className="grid grid-cols-2 gap-3">
                  <input name="min" inputMode="numeric" defaultValue={f.min} placeholder={t.min} aria-label={`${t.prix} ${t.min}`} className="champ" />
                  <input name="max" inputMode="numeric" defaultValue={f.max} placeholder={t.max} aria-label={`${t.prix} ${t.max}`} className="champ" /></div></fieldset>
                <label className="flex min-h-13 items-center gap-3 self-end"><input type="checkbox" name="dispo" value="1" defaultChecked={f.dispo} className="size-7 accent-feuille" />{t.dispoSeul}</label>
              </>}
              <button className="bouton bg-indigo text-white sm:col-span-2">{t.appliquer}</button>
              {nbFiltres > 0 && <a href={lien({ categorie: undefined, zone: undefined, min: undefined, max: undefined, dispo: undefined })} className="py-2 text-center text-indigo underline underline-offset-4 sm:col-span-2">{t.effacer}</a>}
            </div>
          </details>
        </form>

        <nav className="my-4 grid grid-cols-2 rounded-2xl bg-sable p-1 text-center font-bold">
          {[{ n: t.produits, a: !parBoutique, v: undefined }, { n: t.boutiques, a: parBoutique, v: "boutiques" }].map((o) => (
            <a key={o.n} href={lien({ type: o.v })} aria-current={o.a ? "page" : undefined} className={`grid min-h-12 place-items-center rounded-xl ${o.a ? "bg-white text-terre" : "text-ombre"}`}>{o.n}</a>
          ))}
        </nav>

        <h1 className="mb-3 text-xl font-bold">{h1}</h1>
        {(cat || zone) && <p className="mb-4 flex flex-wrap gap-2">
          {cat && <a href={lien({ categorie: undefined })} className={puce}>{nomDe(cat, l)}<X size={20} aria-hidden /></a>}
          {zone && <a href={lien({ zone: undefined })} className={puce}>{nomDe(zone, l)}<X size={20} aria-hidden /></a>}
        </p>}

        {rien ? (
          <div className="py-12 text-center"><SearchX size={64} className="mx-auto mb-4 text-terre" aria-hidden /><p className="text-xl font-bold">{t.rien}</p><p className="mt-2 text-ombre">{t.rienAide}</p></div>
        ) : <div className="grid gap-5">
          {boutiques.liste.length > 0 && <div className="grid gap-3 md:grid-cols-2">{(parBoutique ? boutiques.liste : boutiques.liste.slice(0, 2)).map((b) => <CarteBoutique key={b.id} b={b} t={t} l={l} zones={zones} />)}</div>}
          {produits.liste.length > 0 && <GrilleProduits liste={produits.liste} t={t} />}
        </div>}
        <div className="mt-6 grid gap-3">
          {encore && <a href={lien({ page: f.page + 1 })} className="bouton bg-indigo text-white">{t.plus}</a>}
          {f.page > 1 && <a href={lien({ page: f.page - 1 })} className="bouton border-2 border-sable bg-white text-indigo">{t.precedent}</a>}
        </div>
      </main>
    </>
  );
}
