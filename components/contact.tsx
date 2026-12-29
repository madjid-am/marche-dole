"use client";
import { useEffect, useState } from "react";
import { Flag, Phone, Share2 } from "lucide-react";
import { signaler } from "@/lib/actions-visiteur";

type Cible = { boutique: string; produit?: string };
const noter = (type: string, cible: Cible) => { navigator.sendBeacon("/api/evenement", JSON.stringify({ type, ...cible })); };

/** Compte une vue par page et par session. */
export function Vue({ cible }: { cible: Cible }) {
  const { boutique, produit } = cible;
  useEffect(() => {
    const cle = `vue-${produit ?? boutique}`;
    if (sessionStorage.getItem(cle)) return;
    sessionStorage.setItem(cle, "1");
    noter("vue", { boutique, produit });
  }, [boutique, produit]);
  return null;
}

const LogoWhatsApp = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" className="shrink-0" aria-hidden><path d="M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2Zm0 18.200a8.200 8.200 0 0 1-4.200-1.200l-.3-.2-3 .8.800-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.8-.8 1-.3.200-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.200-.4.700-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a.9.900 0 0 0-.7.300 2.800 2.800 0 0 0-.9 2.100c0 1.200.9 2.400 1 2.600s1.800 2.700 4.300 3.800c1.600.7 2.200.7 3 .6.500-.1 1.500-.6 1.700-1.200s.2-1.100.2-1.200-.300-.2-.5-.3Z" /></svg>
);

export function BoutonsContact({ cible, telephone, whatsapp, message, t }: {
  cible: Cible; telephone: string; whatsapp: string; message: string; t: { appeler: string; whatsapp: string };
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <a href={`tel:${telephone}`} onClick={() => noter("appel", cible)} className="bouton bg-indigo text-lg text-white"><Phone size={26} aria-hidden />{t.appeler}</a>
      <a href={`https://wa.me/${whatsapp.slice(1)}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener" onClick={() => noter("whatsapp", cible)}
        className="bouton bg-feuille text-lg text-white"><LogoWhatsApp />{t.whatsapp}</a>
    </div>
  );
}

export function BoutonPartager({ cible, titre, t }: { cible: Cible; titre: string; t: { partager: string; lienCopie: string } }) {
  const [copie, setCopie] = useState(false);
  async function partager() {
    const url = location.origin + location.pathname;
    noter("partage", cible);
    try {
      if (navigator.share) await navigator.share({ title: titre, text: titre, url });
      else { await navigator.clipboard.writeText(url); setCopie(true); setTimeout(() => setCopie(false), 2500); }
    } catch { /* fermé par la personne */ }
  }
  return <button type="button" onClick={partager} aria-live="polite" className="bouton border-2 border-sable bg-white text-indigo"><Share2 size={24} aria-hidden />{copie ? t.lienCopie : t.partager}</button>;
}

export function Signaler({ cible, t }: { cible: Cible; t: { signaler: string; titre: string; motifs: Record<string, string>; detail: string; envoyer: string; merci: string; echec: string } }) {
  const [etat, setEtat] = useState<"" | "envoi" | "merci" | "echec">("");
  if (etat === "merci") return <p role="status" className="py-3 text-center font-bold text-feuille">{t.merci}</p>;
  return (
    <details className="rounded-2xl">
      <summary className="flex min-h-12 items-center justify-center gap-2 text-ombre underline underline-offset-4"><Flag size={20} aria-hidden />{t.signaler}</summary>
      <form className="mt-2 grid gap-3 rounded-2xl border-2 border-sable bg-white p-4" onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setEtat("envoi");
        setEtat(await signaler(cible, String(f.get("motif")), String(f.get("detail"))).then((ok) => (ok ? "merci" : "echec"), () => "echec" as const));
      }}>
        <fieldset className="grid gap-1"><legend className="mb-1 font-bold">{t.titre}</legend>
          {Object.entries(t.motifs).map(([cle, nom]) => (
            <label key={cle} className="flex min-h-12 items-center gap-3"><input type="radio" name="motif" value={cle} required className="size-6 accent-terre" />{nom}</label>
          ))}
        </fieldset>
        <textarea name="detail" maxLength={500} rows={2} placeholder={t.detail} aria-label={t.detail} className="champ" />
        {etat === "echec" && <p role="alert" className="font-bold text-terre">{t.echec}</p>}
        <button disabled={etat === "envoi"} className="bouton bg-terre text-white">{t.envoyer}</button>
      </form>
    </details>
  );
}
