import { WifiOff } from "lucide-react";
import { Entete } from "@/components/entete";
import { Message } from "@/components/message";
import { langue } from "@/lib/langue";

export default async function PageHorsLigne() {
  const { t } = await langue();
  return (<><Entete /><Message icone={<WifiOff size={64} aria-hidden />} titre={t.horsLigneTitre} aide={t.horsLigneAide}>
    <a href="/" className="bouton bg-indigo text-white">{t.accueil}</a><a href="/favoris" className="bouton border-2 border-sable bg-white text-indigo">{t.favoris}</a></Message></>);
}
