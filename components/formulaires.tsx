"use client";
/* eslint-disable @next/next/no-img-element */
import { useActionState, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Camera, Trash2, X } from "lucide-react";
import { MAX_PHOTOS } from "@/lib/config";
import { enregistrerBoutique, enregistrerProduit, envoyerCode, supprimerProduit, verifierCode, type Etat } from "@/lib/actions-commercant";
import { urlPhoto } from "@/lib/format";
import { textesPrives } from "@/lib/textes-prives";
import type { Boutique, Categorie, Langue, Photo, Produit, Zone } from "@/lib/types";

const Champ = ({ nom, note, children }: { nom: string; note?: string; children: ReactNode }) =>
  <label className="grid gap-1 font-bold"><span>{nom}{note && <span className="font-normal text-ombre"> ({note})</span>}</span>{children}</label>;
const Erreur = ({ children }: { children?: string }) => children ? <p role="alert" className="rounded-xl bg-terre-clair p-3 font-bold text-terre-nuit">{children}</p> : null;

export function Envoyer({ children, attente, className = "bg-terre text-white", ...reste }: { children: ReactNode; attente?: string; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return <button disabled={pending} {...reste} className={`bouton ${className}`}>{pending && attente ? attente : children}</button>;
}

/** Demande confirmation avant d'effacer. */
export function Supprimer({ id, action, l }: { id: string; action: (f: FormData) => Promise<void>; l: Langue }) {
  const t = textesPrives[l];
  const [demande, setDemande] = useState(false);
  if (!demande) return <button type="button" onClick={() => setDemande(true)} className="bouton w-full text-terre"><Trash2 size={22} aria-hidden />{t.supprimer}</button>;
  return (
    <form action={action} className="grid gap-3 rounded-2xl bg-terre-clair p-4 text-center">
      <input type="hidden" name="id" value={id} /><p className="font-bold">{t.confirmer}</p>
      <div className="grid grid-cols-2 gap-3"><button type="button" onClick={() => setDemande(false)} className="bouton bg-white">{t.non}</button><Envoyer>{t.oui}</Envoyer></div>
    </form>
  );
}

export function Connexion({ l }: { l: Langue }) {
  const t = textesPrives[l];
  const [envoi, demander, attend] = useActionState<Etat, FormData>(envoyerCode, {});
  const [verif, verifier, attend2] = useActionState<Etat, FormData>(verifierCode, {});
  const [oublie, setOublie] = useState<Etat>();
  const tel = envoi.tel;
  if (tel && oublie !== envoi) return (
    <form action={verifier} className="grid gap-4">
      <p>{t.codeAide(tel)}</p><input type="hidden" name="tel" value={tel} />
      <Champ nom={t.code}><input name="code" required autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={8} className="champ text-center text-3xl tracking-[.3em]" /></Champ>
      <Erreur>{verif.erreur && t[verif.erreur]}</Erreur>
      <button disabled={attend2} className="bouton bg-indigo text-lg text-white">{attend2 ? t.patience : t.valider}</button>
      <button type="button" onClick={() => setOublie(envoi)} className="min-h-12 text-indigo underline underline-offset-4">{t.changerNumero}</button>
    </form>
  );
  return (
    <form action={demander} className="grid gap-4">
      <p>{t.connexionAide}</p>
      <Champ nom={t.tel}><span className="champ flex items-center gap-2 py-0! focus-within:border-indigo"><span className="text-xl">+227</span>
        <input name="tel" required type="tel" inputMode="tel" autoComplete="tel-national" placeholder="90 12 34 56" className="min-h-14 min-w-0 flex-1 bg-transparent text-xl font-normal outline-none" /></span></Champ>
      <Erreur>{envoi.erreur && t[envoi.erreur]}</Erreur>
      <button disabled={attend} className="bouton bg-indigo text-lg text-white">{attend ? t.patience : t.recevoirCode}</button>
    </form>
  );
}

// ── Photos : réduites dans le téléphone avant l'envoi, pour économiser le forfait ──

type Nouvelle = { cle: string; photo: File; mini: File; apercu: string };

async function reduire(img: ImageBitmap | HTMLImageElement, cote: number, max: number): Promise<File> {
  const k = Math.min(1, cote / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  let b: Blob | null = null;
  for (let q = 0.75; q > 0.3; q -= 0.12) {
    b = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/webp", q));
    if (b && b.type !== "image/webp") b = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", q)); // vieux navigateurs
    if (b && b.size <= max) break;
  }
  if (!b) throw new Error("compression");
  return new File([b], "photo", { type: b.type });
}

async function preparer(f: File): Promise<Nouvelle> {
  let img: ImageBitmap | HTMLImageElement;
  try { img = await createImageBitmap(f, { imageOrientation: "from-image" }); }
  catch {
    const el = new Image(); el.src = URL.createObjectURL(f);
    try { await el.decode(); } finally { URL.revokeObjectURL(el.src); }
    img = el;
  }
  const photo = await reduire(img, 900, 120_000), mini = await reduire(img, 320, 25_000);
  if ("close" in img) img.close();
  return { cle: crypto.randomUUID?.() ?? String(Math.random()), photo, mini, apercu: URL.createObjectURL(mini) };
}

function ChoixPhotos({ max, existantes, nouvelles, setNouvelles, enlevees, setEnlevees, libelle, erreur, arche }: {
  max: number; existantes: Photo[]; nouvelles: Nouvelle[]; setNouvelles: (f: (l: Nouvelle[]) => Nouvelle[]) => void;
  enlevees: string[]; setEnlevees: (l: string[]) => void; libelle: string; erreur: (oui: boolean) => void; arche?: boolean;
}) {
  const [travail, setTravail] = useState(false);
  const gardees = existantes.filter((p) => !enlevees.includes(p.id));
  const reste = max - gardees.length - nouvelles.length;
  const forme = `relative aspect-square overflow-hidden ${arche ? "arche" : "rounded-2xl"}`;
  const Croix = ({ f }: { f: () => void }) => <button type="button" onClick={f} aria-label="✕" className="absolute bottom-1 right-1 grid size-11 place-items-center rounded-full bg-encre/85 text-white"><X size={24} aria-hidden /></button>;
  return (
    <div className="grid grid-cols-2 gap-3">
      {gardees.map((p) => <div key={p.id} className={forme}><img src={urlPhoto(p.chemin, true)} alt="" className="size-full object-cover" />{!arche && <Croix f={() => setEnlevees([...enlevees, p.id])} />}</div>)}
      {nouvelles.map((p) => <div key={p.cle} className={forme}><img src={p.apercu} alt="" className="size-full object-cover" /><Croix f={() => { URL.revokeObjectURL(p.apercu); setNouvelles((l) => l.filter((x) => x.cle !== p.cle)); }} /></div>)}
      {(reste > 0 || (arche && !nouvelles.length)) && (
        <label className={`${forme} grid cursor-pointer place-items-center border-3 border-dashed border-terre bg-terre-clair text-center font-bold text-terre focus-within:outline-3 focus-within:outline-ocre`}>
          <span className="grid justify-items-center gap-1 px-2 leading-tight"><Camera size={46} className={travail ? "animate-pulse" : ""} aria-hidden />{travail ? "…" : libelle}</span>
          <input type="file" accept="image/*" multiple={max > 1} disabled={travail} className="absolute inset-0 size-full cursor-pointer opacity-0" onChange={async (e) => {
            const champ = e.currentTarget, fichiers = [...(champ.files ?? [])].slice(0, Math.max(1, reste));
            setTravail(true); erreur(false);
            try { for (const f of fichiers) { const n = await preparer(f); setNouvelles((l) => (arche ? [n] : [...l, n])); } }
            catch { erreur(true); }
            setTravail(false); champ.value = "";
          }} />
        </label>
      )}
    </div>
  );
}

/** Garde ce qui est saisi si l'envoi échoue : la connexion coupe souvent. */
function useEnvoi(action: (e: Etat, f: FormData) => Promise<Etat>, nouvelles: Nouvelle[]) {
  const [etat, setEtat] = useState<Etat>({});
  const [attend, lancer] = useTransition();
  const alerte = useRef<HTMLDivElement>(null);
  useEffect(() => { if (etat.erreur) alerte.current?.scrollIntoView({ block: "center" }); }, [etat]);
  const envoyer = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    nouvelles.forEach((n) => { f.append("photos", n.photo); f.append("minis", n.mini); });
    if (!navigator.onLine) return setEtat({ erreur: "e_serveur" });
    lancer(async () => { const r = await action({}, f).catch((x) => { if (String(x?.digest).startsWith("NEXT_REDIRECT")) throw x; return { erreur: "e_serveur" } as Etat; }); setEtat(r ?? {}); });
  };
  return { etat, setEtat, attend, envoyer, alerte };
}

const options = (l: Langue, liste: (Categorie | Zone)[]) => liste.map((c) => <option key={c.id} value={c.id}>{l === "ha" ? c.nom_ha : c.nom_fr}</option>);

export function FormProduit({ l, categories, produit, categorieParDefaut }: { l: Langue; categories: Categorie[]; produit?: Produit; categorieParDefaut: number }) {
  const t = textesPrives[l];
  const [nouvelles, setNouvelles] = useState<Nouvelle[]>([]);
  const [enlevees, setEnlevees] = useState<string[]>([]);
  const [discuter, setDiscuter] = useState(produit ? produit.prix === null : false);
  const { etat, setEtat, attend, envoyer, alerte } = useEnvoi(enregistrerProduit, nouvelles);
  return (
    <>
      <form onSubmit={envoyer} className="grid gap-5">
        <input type="hidden" name="id" value={produit?.id ?? ""} />{enlevees.map((x) => <input key={x} type="hidden" name="enlever" value={x} />)}
        <ChoixPhotos max={MAX_PHOTOS} existantes={produit?.photos ?? []} {...{ nouvelles, setNouvelles, enlevees, setEnlevees }} libelle={t.ajouterPhoto} erreur={(o) => setEtat(o ? { erreur: "e_photo" } : {})} />
        <Champ nom={t.nomProduit}><input name="nom" required minLength={2} maxLength={80} defaultValue={produit?.nom} placeholder={t.nomProduitEx} className="champ text-lg font-normal" /></Champ>
        <div className="grid gap-1">
          <Champ nom={t.prix}><input name="prix" inputMode="numeric" disabled={discuter} required={!discuter} defaultValue={produit?.prix ?? ""} className="champ text-2xl disabled:bg-sable" /></Champ>
          <label className="flex min-h-12 items-center gap-3"><input type="checkbox" name="discuter" value="1" checked={discuter} onChange={(e) => setDiscuter(e.target.checked)} className="size-7 accent-terre" />{t.aDiscuter}</label>
        </div>
        <Champ nom={t.categorie}><select name="categorie" required defaultValue={produit?.categorie_id ?? categorieParDefaut} className="champ font-normal">{options(l, categories)}</select></Champ>
        <details open={!!(produit?.description || produit?.mots_cles)}><summary className="min-h-12 content-center font-bold text-indigo underline underline-offset-4">{t.plusDetails}</summary>
          <div className="grid gap-4 pt-2">
            <Champ nom={t.description} note={t.facultatif}><textarea name="description" rows={3} maxLength={800} defaultValue={produit?.description} className="champ font-normal" /></Champ>
            <Champ nom={t.autresNoms} note={t.facultatif}><input name="mots_cles" maxLength={200} defaultValue={produit?.mots_cles} placeholder={t.autresNomsEx} className="champ font-normal" /></Champ>
          </div></details>
        <div ref={alerte}><Erreur>{etat.erreur && t[etat.erreur]}</Erreur></div>
        <button disabled={attend} className="bouton bg-terre text-lg text-white">{attend ? t.patience : produit ? t.enregistrer : t.publier}</button>
      </form>
      {produit && <div className="mt-4"><Supprimer id={produit.id} action={supprimerProduit} l={l} /></div>}
    </>
  );
}

export function FormBoutique({ l, categories, zones, boutique: b, telephone, jours }: { l: Langue; categories: Categorie[]; zones: Zone[]; boutique: Boutique | null; telephone: string; jours: string[] }) {
  const t = textesPrives[l];
  const [nouvelles, setNouvelles] = useState<Nouvelle[]>([]);
  const { etat, setEtat, attend, envoyer, alerte } = useEnvoi(enregistrerBoutique, nouvelles);
  const local = (n?: string | null) => n?.replace("+227", "") ?? "";
  return (
    <form onSubmit={envoyer} className="grid gap-5">
      <p className="font-bold">{t.photoBoutique}</p>
      <ChoixPhotos arche max={1} existantes={b?.photo && !nouvelles.length ? [{ id: "b", chemin: b.photo, ordre: 0 }] : []} {...{ nouvelles, setNouvelles }} enlevees={[]} setEnlevees={() => {}} libelle={t.ajouterPhoto} erreur={(o) => setEtat(o ? { erreur: "e_photo" } : {})} />
      <Champ nom={t.nomBoutique}><input name="nom" required minLength={2} maxLength={60} defaultValue={b?.nom} className="champ text-lg font-normal" /></Champ>
      <Champ nom={t.categorie}><select name="categorie" required defaultValue={b?.categorie_id ?? ""} className="champ font-normal"><option value="" disabled>{t.choisir}</option>{options(l, categories)}</select></Champ>
      <Champ nom={t.description} note={t.facultatif}><textarea name="description" rows={3} maxLength={600} defaultValue={b?.description} className="champ font-normal" /></Champ>
      <Champ nom={t.zone}><select name="zone" required defaultValue={b?.zone_id ?? ""} className="champ font-normal"><option value="" disabled>{t.choisir}</option>{options(l, zones)}</select></Champ>
      <div className="grid grid-cols-2 gap-3">
        <Champ nom={t.allee}><input name="allee" maxLength={40} defaultValue={b?.allee ?? ""} className="champ font-normal" /></Champ>
        <Champ nom={t.numero}><input name="numero" maxLength={20} defaultValue={b?.numero ?? ""} className="champ font-normal" /></Champ>
      </div>
      <Champ nom={t.repere}><input name="repere" maxLength={120} defaultValue={b?.repere ?? ""} placeholder={t.repereEx} className="champ font-normal" /></Champ>
      <Champ nom={`${t.telBoutique} (+227)`}><input name="telephone" type="tel" required defaultValue={local(b?.telephone ?? telephone)} className="champ font-normal" /></Champ>
      <Champ nom={t.whatsapp} note={t.facultatif}><input name="whatsapp" type="tel" defaultValue={b?.whatsapp !== b?.telephone ? local(b?.whatsapp) : ""} className="champ font-normal" /></Champ>
      <fieldset><legend className="mb-1 font-bold">{t.jours}</legend><div className="grid grid-cols-2 gap-x-3">
        {jours.map((j, i) => <label key={j} className="flex min-h-12 items-center gap-3"><input type="checkbox" name="jours" value={i + 1} defaultChecked={b ? b.jours.includes(i + 1) : true} className="size-6 accent-indigo" />{j}</label>)}</div></fieldset>
      <div className="grid grid-cols-2 gap-3">
        <Champ nom={t.ouvre}><input name="ouvre" type="time" required defaultValue={b?.ouvre.slice(0, 5) ?? "08:00"} className="champ font-normal" /></Champ>
        <Champ nom={t.ferme}><input name="ferme" type="time" required defaultValue={b?.ferme.slice(0, 5) ?? "18:00"} className="champ font-normal" /></Champ>
      </div>
      <div ref={alerte}><Erreur>{etat.erreur && t[etat.erreur]}</Erreur></div>
      <button disabled={attend} className="bouton bg-terre text-lg text-white">{attend ? t.patience : t.enregistrer}</button>
    </form>
  );
}
