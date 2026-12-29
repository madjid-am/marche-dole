/* eslint-disable @next/next/no-img-element */
import { BadgeCheck, Star } from "lucide-react";
import { telLisible, urlPhoto } from "@/lib/format";
import { langue } from "@/lib/langue";
import { exigerAdmin } from "@/lib/supabase";
import { textesPrives } from "@/lib/textes-prives";
import type { Boutique } from "@/lib/types";

const STATUTS = ["en_attente", "validee", "suspendue"] as const;

export default async function Boutiques({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  const [{ sb }, { l }, s] = await Promise.all([exigerAdmin(), langue(), searchParams]);
  const t = textesPrives[l], statut = STATUTS.find((x) => x === s.statut);
  let r = sb.from("boutiques").select("*").order("cree_le", { ascending: false }).limit(500);
  if (statut) r = r.eq("statut", statut);
  const { data, error } = await r.returns<Boutique[]>();
  if (error) throw new Error(error.message);
  return (<>
    <h1 className="mb-3 text-2xl font-bold">{t.boutiques}</h1>
    <nav className="mb-4 flex flex-wrap gap-2">{[undefined, ...STATUTS].map((x) => <a key={x ?? ""} href={`/admin/boutiques${x ? `?statut=${x}` : ""}`} aria-current={x === statut ? "page" : undefined}
      className={`grid min-h-11 place-items-center rounded-full px-4 font-bold leading-tight ${x === statut ? "bg-indigo text-white" : "bg-indigo-clair text-indigo"}`}>{x ? t.etats[x] : t.toutesB}</a>)}</nav>
    {!data.length && <p className="text-ombre">{t.aucuneBoutique}</p>}
    <ul className="grid gap-3">{data.map((b) => <li key={b.id}><a href={`/admin/boutiques/${b.id}`} className="flex items-center gap-3 rounded-2xl border-2 border-sable bg-white p-3">
      <img src={urlPhoto(b.photo, true)} alt="" loading="lazy" className="arche h-20 w-17 shrink-0 object-cover" />
      <span className="min-w-0"><span className="flex items-center gap-1 text-lg font-bold leading-tight">{b.nom}{b.verifiee && <BadgeCheck size={20} className="shrink-0 text-feuille" aria-hidden />}{b.vedette && <Star size={18} fill="currentColor" className="shrink-0 text-ocre" aria-hidden />}</span>
        <span className="block text-ombre">{telLisible(b.telephone)}</span><span className={`font-bold ${b.statut === "validee" ? "text-feuille" : "text-terre"}`}>{t.etats[b.statut]}</span>{b.exemple && <span className="text-ombre"> · exemple</span>}</span></a></li>)}</ul>
  </>);
}
