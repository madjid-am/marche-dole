import { ArrowLeft, Languages } from "lucide-react";
import { NOM } from "@/lib/config";
import { langue } from "@/lib/langue";
import { Logo } from "./logo";

/** Barre du haut. `retour` affiche une flèche vers la page parente. */
export async function Entete({ retour }: { retour?: string }) {
  const { l, t } = await langue();
  return (
    <header className="sans-impression bg-indigo-nuit text-white">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-3 py-2">
        {retour && <a href={retour} aria-label={t.retour} className="grid size-12 place-items-center rounded-full"><ArrowLeft size={28} aria-hidden /></a>}
        <a href="/" className="flex min-h-12 min-w-0 flex-1 items-center gap-2 text-lg font-bold leading-tight"><Logo />{NOM}</a>
        <a href={`/langue?l=${l === "ha" ? "fr" : "ha"}`} lang={l === "ha" ? "fr" : "ha"}
          className="flex min-h-12 items-center gap-1.5 rounded-xl border-2 border-white/40 px-3 text-base font-bold">
          <Languages size={22} aria-hidden />{t.autreLangue}
        </a>
      </div>
    </header>
  );
}
