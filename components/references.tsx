"use client";
/* eslint-disable @next/next/no-img-element */
import { useActionState } from "react";
import { enregistrerReference } from "@/lib/actions-admin";
import type { Etat } from "@/lib/actions-commercant";
import { textesPrives } from "@/lib/textes-prives";
import type { Categorie, Langue, Zone } from "@/lib/types";

/** Une catégorie ou une zone à modifier ; sans `r`, le formulaire d'ajout. */
function Fiche({ l, table, r, icones, ordre }: { l: Langue; table: "categories" | "zones"; r?: Zone & { icone?: string }; icones: string[]; ordre: number }) {
  const t = textesPrives[l];
  const [etat, action, attend] = useActionState<Etat, FormData>(enregistrerReference, {});
  return (
    <details className="rounded-2xl border-2 border-sable bg-white">
      <summary className={`flex min-h-14 items-center gap-3 px-3 py-2 font-bold ${r ? "" : "text-terre"}`}>{r?.icone && <img src={`/exemples/${r.icone}.svg`} alt="" className="arche size-12" />}{r ? (l === "ha" ? r.nom_ha : r.nom_fr) : `+ ${t.nouvelle}`}</summary>
      <form action={action} className="grid gap-3 border-t-2 border-sable p-4">
        <input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={r?.id ?? ""} />
        <label className="grid gap-1">{t.nomFr}<input name="nom_fr" required minLength={2} maxLength={60} defaultValue={r?.nom_fr} className="champ" /></label>
        <label className="grid gap-1">{t.nomHa}<input name="nom_ha" lang="ha" maxLength={60} defaultValue={r?.nom_ha} className="champ" /></label>
        {icones.length > 0 && <label className="grid gap-1">{t.icone}<select name="icone" defaultValue={r?.icone ?? "services"} className="champ">{icones.map((i) => <option key={i}>{i}</option>)}</select></label>}
        <label className="grid gap-1">{t.ordre}<input name="ordre" type="number" min={0} max={999} defaultValue={r?.ordre ?? ordre} className="champ" /></label>
        {etat.erreur && <p role="alert" className="font-bold text-terre">{t[etat.erreur]}</p>}
        <div className="grid grid-cols-2 gap-3"><button disabled={attend} className="bouton bg-indigo text-white">{t.enregistrer}</button>
          {r && <button name="supprimer" value="1" formNoValidate disabled={attend} className="bouton text-terre">{t.supprimer}</button>}</div>
      </form>
    </details>
  );
}

export function References({ l, table, liste, icones = [] }: { l: Langue; table: "categories" | "zones"; liste: (Categorie | Zone)[]; icones?: string[] }) {
  return <div className="grid gap-3">{liste.map((r) => <Fiche key={`${r.id}-${r.nom_fr}-${r.nom_ha}-${r.ordre}`} {...{ l, table, r, icones }} ordre={0} />)}<Fiche key={`+${liste.length}`} {...{ l, table, icones }} ordre={liste.length + 1} /></div>;
}
