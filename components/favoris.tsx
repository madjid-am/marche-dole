"use client";
import { useEffect, useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import type { Favori } from "@/lib/types";

const CLE = "favoris", RETIRES = "favoris-retires";
const abonner = (f: () => void) => {
  addEventListener("storage", f); addEventListener("favoris", f);
  return () => { removeEventListener("storage", f); removeEventListener("favoris", f); };
};
const brut = () => { try { return localStorage.getItem(CLE) ?? "[]"; } catch { return "[]"; } };
const lire = (cle = CLE) => { try { return JSON.parse(localStorage.getItem(cle) ?? "[]"); } catch { return []; } };
const ecrire = (l: Favori[]) => { try { localStorage.setItem(CLE, JSON.stringify(l)); } catch { /* mémoire pleine */ } dispatchEvent(new Event("favoris")); };
const useFavoris = (): Favori[] => JSON.parse(useSyncExternalStore(abonner, brut, () => "[]"));

async function synchroniser() {
  const l: Favori[] = lire(), retires: string[] = lire(RETIRES);
  const de = (type: Favori["type"]) => l.filter((f) => f.type === type).map((f) => f.id);
  try {
    const r = await fetch("/api/favoris", { method: "POST", body: JSON.stringify({ produits: de("produit"), boutiques: de("boutique"), retires }) });
    if (!r.ok) return;
    const frais: Favori[] = await r.json();
    if (brut() !== JSON.stringify(l)) return; // modifié pendant l'attente : on ne l'écrase pas
    localStorage.removeItem(RETIRES);
    const rang = new Map(l.map((f, i) => [f.id, i]));
    ecrire(frais.sort((a, b) => (rang.get(a.id) ?? 999) - (rang.get(b.id) ?? 999)));
  } catch { /* hors connexion : la copie du téléphone suffit */ }
}

function basculer(f: Favori) {
  const l: Favori[] = lire();
  if (l.some((x) => x.id === f.id)) {
    ecrire(l.filter((x) => x.id !== f.id));
    localStorage.setItem(RETIRES, JSON.stringify([...lire(RETIRES), f.id].slice(-100)));
  } else {
    ecrire([f, ...l]);
    localStorage.setItem(RETIRES, JSON.stringify(lire(RETIRES).filter((x: string) => x !== f.id)));
  }
}

export function BoutonFavori({ favori, t, className = "" }: { favori: Favori; t: { garder: string; garde: string }; className?: string }) {
  const oui = useFavoris().some((f) => f.id === favori.id);
  return (
    <button type="button" aria-pressed={oui} onClick={() => basculer(favori)}
      className={`bouton border-2 border-sable bg-white text-terre ${className}`}>
      <Heart size={26} fill={oui ? "currentColor" : "none"} aria-hidden />{oui ? t.garde : t.garder}
    </button>
  );
}

export function ListeFavoris({ t }: { t: { vide: string; aide: string; retirer: string } }) {
  const l = useFavoris();
  useEffect(() => { synchroniser(); }, []);
  if (!l.length) return (
    <div className="mx-auto max-w-sm py-14 text-center">
      <Heart size={64} className="mx-auto mb-4 text-terre" aria-hidden />
      <h2 className="text-xl font-bold">{t.vide}</h2><p className="mt-2 text-ombre">{t.aide}</p>
    </div>
  );
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {l.map((f) => (
        <li key={f.id} className="flex items-center gap-3 rounded-2xl border-2 border-sable bg-white p-2">
          <a href={f.url} className="flex min-w-0 flex-1 items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.photo ?? ""} alt="" width={76} height={76} className={`size-19 shrink-0 object-cover ${f.type === "boutique" ? "arche" : "rounded-xl"}`} />
            <span className="min-w-0"><span className="block font-bold leading-tight">{f.nom}</span><span className="text-indigo">{f.sous}</span></span>
          </a>
          <button type="button" onClick={() => basculer(f)} aria-label={`${t.retirer} ${f.nom}`} className="grid size-12 shrink-0 place-items-center text-terre"><Heart fill="currentColor" size={28} aria-hidden /></button>
        </li>
      ))}
    </ul>
  );
}
