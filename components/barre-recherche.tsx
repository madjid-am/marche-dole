import { Search } from "lucide-react";
import type { Textes } from "@/lib/textes";

export const ChampRecherche = ({ t, q = "" }: { t: Textes; q?: string }) => (
  <div className="flex overflow-hidden rounded-2xl border-3 border-ocre bg-white focus-within:border-indigo">
    <input type="search" name="q" defaultValue={q} placeholder={t.placeholder} aria-label={t.chercher} maxLength={80} autoComplete="off" enterKeyHint="search"
      className="min-h-14 min-w-0 flex-1 px-4 text-lg text-encre outline-none" />
    <button aria-label={t.chercher} className="grid w-16 place-items-center bg-ocre text-encre"><Search size={28} strokeWidth={2.6} aria-hidden /></button>
  </div>
);
