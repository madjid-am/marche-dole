"use client";
import { usePathname } from "next/navigation";
import { Heart, House, Search, Store } from "lucide-react";

export function NavBas({ t }: { t: { accueil: string; chercher: string; favoris: string; maBoutique: string } }) {
  const chemin = usePathname();
  const liens = [
    { href: "/", nom: t.accueil, Icone: House, actif: chemin === "/" },
    { href: "/recherche", nom: t.chercher, Icone: Search, actif: chemin.startsWith("/recherche") },
    { href: "/favoris", nom: t.favoris, Icone: Heart, actif: chemin === "/favoris" },
    { href: "/commercant", nom: t.maBoutique, Icone: Store, actif: /^\/(commercant|admin)/.test(chemin) },
  ];
  return (
    <nav className="sans-impression fixed inset-x-0 bottom-0 z-20 border-t-2 border-sable bg-white pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-lg">
        {liens.map(({ href, nom, Icone, actif }) => (
          <li key={href} className="flex-1">
            <a href={href} aria-current={actif ? "page" : undefined}
              className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[.8125rem] leading-tight ${actif ? "font-bold text-terre" : "text-ombre"}`}>
              <span className={`rounded-full px-4 py-0.5 ${actif ? "bg-terre-clair" : ""}`}><Icone size={26} strokeWidth={actif ? 2.6 : 2} aria-hidden /></span>
              {nom}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
