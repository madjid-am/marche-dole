import { References } from "@/components/references";
import exemples from "@/donnees/exemples.json";
import { referentiel } from "@/lib/catalogue";
import { langue } from "@/lib/langue";
import { exigerAdmin } from "@/lib/supabase";
import { textesPrives } from "@/lib/textes-prives";

export default async function Categories() {
  await exigerAdmin();
  const [{ l }, { categories }] = await Promise.all([langue(), referentiel()]);
  const dessins = [...exemples.boutiques, ...exemples.produits].map((x) => x.photo.replace(/^\/exemples\/|\.svg$/g, ""));
  const icones = [...new Set([...dessins, ...categories.map((c) => c.icone), "services"])].sort();
  return (<><h1 className="mb-4 text-2xl font-bold">{textesPrives[l].categories}</h1><References l={l} table="categories" liste={categories} icones={icones} /></>);
}
