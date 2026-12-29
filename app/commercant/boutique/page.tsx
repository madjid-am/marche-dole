import { FormBoutique } from "@/components/formulaires";
import { referentiel } from "@/lib/catalogue";
import { langue } from "@/lib/langue";
import { exigerCommercant } from "@/lib/supabase";
import { textesPrives } from "@/lib/textes-prives";

export default async function EditerBoutique() {
  const { boutique, telephone } = await exigerCommercant();
  const [{ l, t }, ref] = await Promise.all([langue(), referentiel()]);
  return (<><h1 className="mb-5 text-2xl font-bold">{boutique ? textesPrives[l].modifierBoutique : textesPrives[l].creerBoutique}</h1>
    <FormBoutique l={l} {...ref} boutique={boutique} telephone={telephone} jours={t.jours} /></>);
}
