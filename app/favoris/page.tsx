import type { Metadata } from "next";
import { Entete } from "@/components/entete";
import { ListeFavoris } from "@/components/favoris";
import { langue } from "@/lib/langue";

export const metadata: Metadata = { title: "Favoris" };

export default async function Favoris() {
  const { t } = await langue();
  return (<><Entete retour="/" /><main className="mx-auto max-w-5xl px-4 pt-5"><h1 className="mb-4 text-2xl font-bold">{t.favoris}</h1>
    <ListeFavoris t={{ vide: t.favorisVide, aide: t.favorisAide, retirer: "✕" }} /></main></>);
}
