/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { Entete } from "@/components/entete";
import { referentiel } from "@/lib/catalogue";
import { nomDe } from "@/lib/format";
import { langue } from "@/lib/langue";

export const metadata: Metadata = { title: "Catégories" };

export default async function Categories() {
  const [{ l, t }, { categories }] = await Promise.all([langue(), referentiel()]);
  return (
    <>
      <Entete retour="/" />
      <main className="mx-auto max-w-5xl px-4 pt-5">
        <h1 className="mb-4 text-2xl font-bold">{t.categories}</h1>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c.id}><a href={`/recherche?categorie=${c.id}`} className="flex items-center gap-4 rounded-2xl border-2 border-sable bg-white p-2 text-lg font-bold leading-tight">
              <img src={`/exemples/${c.icone}.svg`} alt="" width={76} height={76} className="arche size-19 object-cover" />{nomDe(c, l)}</a></li>
          ))}
        </ul>
      </main>
    </>
  );
}
