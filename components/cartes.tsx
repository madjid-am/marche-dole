/* eslint-disable @next/next/no-img-element -- photos déjà compressées par le téléphone du commerçant */
import { BadgeCheck } from "lucide-react";
import { nomDe, prixFCFA, urlPhoto } from "@/lib/format";
import type { Textes } from "@/lib/textes";
import type { Boutique, CarteP, Langue, Zone } from "@/lib/types";

export const Etiquette = ({ children, className = "" }: { children: React.ReactNode; className?: string }) =>
  <span className={`rounded-md bg-encre/85 px-2 py-0.5 text-xs font-bold text-white ${className}`}>{children}</span>;

export function CarteProduit({ p, t, prioritaire = false }: { p: CarteP; t: Textes; prioritaire?: boolean }) {
  return (
    <a href={`/produit/${p.id}`} className="flex flex-col overflow-hidden rounded-2xl border-2 border-sable bg-white">
      <span className="relative block">
        <img src={urlPhoto(p.photo, true)} alt="" width={320} height={320} loading={prioritaire ? "eager" : "lazy"} decoding="async"
          className={`aspect-square w-full object-cover ${p.disponible ? "" : "opacity-60 grayscale"}`} />
        {p.exemple && <Etiquette className="absolute left-2 top-2">{t.exemple}</Etiquette>}
        {!p.disponible && <Etiquette className="absolute bottom-2 left-2 bg-terre-nuit!">{t.epuise}</Etiquette>}
      </span>
      <span className="flex flex-1 flex-col p-3">
        <span className="line-clamp-2 leading-snug">{p.nom}</span>
        <span className="mt-auto pt-1 text-lg font-bold leading-tight text-indigo">{p.prix === null ? t.prixDiscuter : prixFCFA(p.prix)}</span>
        <span className="mt-1 flex items-center gap-1 text-sm text-ombre"><span className="truncate">{p.boutique_nom}</span>
          {p.verifiee && <BadgeCheck size={18} className="shrink-0 text-feuille" aria-label={t.verifiee} />}</span>
      </span>
    </a>
  );
}

export const GrilleProduits = ({ liste, t }: { liste: CarteP[]; t: Textes }) => (
  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{liste.map((p, i) => <CarteProduit key={p.id} p={p} t={t} prioritaire={i < 2} />)}</div>
);

export function CarteBoutique({ b, t, l, zones }: { b: Boutique; t: Textes; l: Langue; zones: Zone[] }) {
  return (
    <a href={`/boutique/${b.slug}`} className="flex items-center gap-3 rounded-2xl border-2 border-sable bg-white p-3">
      <img src={urlPhoto(b.photo, true)} alt="" width={84} height={96} loading="lazy" className="arche h-24 w-21 shrink-0 object-cover" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 text-lg font-bold leading-tight">{b.nom}{b.verifiee && <BadgeCheck size={22} className="shrink-0 text-feuille" aria-label={t.verifiee} />}</span>
        <span className="line-clamp-2 leading-snug text-ombre">{b.description}</span>
        <span className="mt-1 flex items-center gap-2 text-sm text-indigo">{nomDe(zones.find((z) => z.id === b.zone_id), l)}{b.exemple && <Etiquette>{t.exemple}</Etiquette>}</span>
      </span>
    </a>
  );
}
