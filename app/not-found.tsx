import { SearchX } from "lucide-react";
import { Entete } from "@/components/entete";
import { Message } from "@/components/message";
import { langue } from "@/lib/langue";

export default async function Introuvable() {
  const { t } = await langue();
  return (<><Entete /><Message icone={<SearchX size={64} aria-hidden />} titre={t.introuvable} aide={t.introuvableAide}>
    <a href="/recherche" className="bouton bg-indigo text-white">{t.chercher}</a></Message></>);
}
