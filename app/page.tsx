/* eslint-disable @next/next/no-img-element */
import { LayoutGrid, Store } from "lucide-react";
import { ChampRecherche } from "@/components/barre-recherche";
import { CarteBoutique, GrilleProduits } from "@/components/cartes";
import { Entete } from "@/components/entete";
import { Installer } from "@/components/installer";
import { accueil, referentiel } from "@/lib/catalogue";
import { nomDe } from "@/lib/format";
import { langue } from "@/lib/langue";

export default async function Accueil() {
  const [{ l, t }, { categories, zones }, { vedettes, nouveautes }] = await Promise.all([langue(), referentiel(), accueil()]);
  const titre = "text-2xl font-bold";
  return (
    <>
      <Entete />
      <section className="bg-indigo-nuit pt-3">
        <div className="zankwaye" />
        <div className="enduit px-4 pb-6 pt-3 text-white">
          <div className="mx-auto max-w-2xl">
            <h1 className="mb-4 text-center text-[1.75rem] font-bold">{t.slogan}</h1>
            <form action="/recherche"><ChampRecherche t={t} /></form>
          </div>
        </div>
        <div className="frise bg-terre-nuit" />
      </section>

      <main className="mx-auto grid max-w-5xl gap-9 px-4 pt-6">
        <section aria-labelledby="cat">
          <h2 id="cat" className={titre}>{t.categories}</h2>
          <ul className="mt-3 grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4 md:grid-cols-6">
            {categories.map((c, i) => (
              // Sur petit écran : 8 catégories, puis « Tout voir »
              <li key={c.id} className={i > 7 ? "hidden md:block" : ""}>
                <a href={`/recherche?categorie=${c.id}`} className="flex flex-col items-center gap-1.5 text-center text-[.9375rem] leading-tight">
                  <img src={`/exemples/${c.icone}.svg`} alt="" width={96} height={96} className="arche aspect-square w-full max-w-24 object-cover" />{nomDe(c, l)}
                </a>
              </li>
            ))}
            <li>
              <a href="/categories" className="flex flex-col items-center gap-1.5 text-center text-[.9375rem] font-bold leading-tight text-indigo">
                <span className="arche grid aspect-square w-full max-w-24 place-items-center bg-indigo text-white"><LayoutGrid size={36} aria-hidden /></span>{t.toutVoir}
              </a>
            </li>
          </ul>
        </section>

        {vedettes.length > 0 && <section>
          <div className="mb-3 flex items-baseline justify-between gap-3"><h2 className={titre}>{t.vedettes}</h2>
            <a href="/recherche?type=boutiques" className="shrink-0 py-2 font-bold text-indigo underline underline-offset-4">{t.toutVoir}</a></div>
          <div className="grid gap-3 md:grid-cols-2">{vedettes.map((b) => <CarteBoutique key={b.id} b={b} t={t} l={l} zones={zones} />)}</div>
        </section>}

        {nouveautes.length > 0 && <section>
          <div className="mb-3 flex items-baseline justify-between gap-3"><h2 className={titre}>{t.nouveautes}</h2>
            <a href="/recherche" className="shrink-0 py-2 font-bold text-indigo underline underline-offset-4">{t.toutVoir}</a></div>
          <GrilleProduits liste={nouveautes} t={t} />
        </section>}

        <section className="grid gap-3 rounded-2xl bg-ocre-clair p-5 text-center">
          <h2 className="text-xl font-bold">{t.vendre}</h2><p>{t.vendreAide}</p>
          <a href="/commercant" className="bouton bg-terre text-white"><Store size={24} aria-hidden />{t.ouvrir}</a>
          <Installer texte={t.installer} />
        </section>
      </main>
    </>
  );
}
