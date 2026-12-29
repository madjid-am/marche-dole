import { redirect } from "next/navigation";
import { Connexion } from "@/components/formulaires";
import { Logo } from "@/components/logo";
import { DEMO } from "@/lib/config";
import { langue } from "@/lib/langue";
import { session } from "@/lib/supabase";
import { textesPrives } from "@/lib/textes-prives";

export default async function PageConnexion() {
  const { l } = await langue();
  const t = textesPrives[l];
  if (await session()) redirect("/commercant");
  return (
    <div className="mx-auto max-w-sm pt-4">
      <div className="mb-4 grid justify-items-center gap-3"><Logo taille={84} /><h1 className="text-2xl font-bold">{t.connexionTitre}</h1></div>
      {DEMO ? <p className="rounded-2xl bg-ocre-clair p-4 text-center">{t.demo}</p> : <Connexion l={l} />}
    </div>
  );
}
