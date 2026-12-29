import { References } from "@/components/references";
import { referentiel } from "@/lib/catalogue";
import { langue } from "@/lib/langue";
import { exigerAdmin } from "@/lib/supabase";
import { textesPrives } from "@/lib/textes-prives";

export default async function Zones() {
  await exigerAdmin();
  const [{ l }, { zones }] = await Promise.all([langue(), referentiel()]);
  return (<><h1 className="mb-4 text-2xl font-bold">{textesPrives[l].zones}</h1><References l={l} table="zones" liste={zones} /></>);
}
