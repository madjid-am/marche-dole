/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, Clock, MapPin, QrCode } from "lucide-react";
import { Etiquette, GrilleProduits } from "@/components/cartes";
import { BoutonPartager, BoutonsContact, Signaler, Vue } from "@/components/contact";
import { Entete } from "@/components/entete";
import { BoutonFavori } from "@/components/favoris";
import { lireBoutique, produitsDe, referentiel } from "@/lib/catalogue";
import { favoriBoutique } from "@/lib/favori";
import { estOuvert, nomDe, telLisible, urlPhoto } from "@/lib/format";
import { langue } from "@/lib/langue";

type Props = { params: Promise<{ slug: string }> };
const MURS = ["#a8452a", "#8a5a12", "#27337a", "#7e3019"]; // chaque boutique a sa façade

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await lireBoutique((await params).slug);
  if (!b) return {};
  return { title: b.nom, description: b.description, openGraph: { title: b.nom, description: b.description, ...(b.photo && !b.photo.endsWith(".svg") ? { images: [urlPhoto(b.photo)] } : {}) } };
}

export default async function Vitrine({ params }: Props) {
  const b = await lireBoutique((await params).slug);
  if (!b) notFound();
  const [{ l, t }, { categories, zones }, produits] = await Promise.all([langue(), referentiel(), produitsDe(b)]);
  const cible = { boutique: b.id };
  const ouvert = estOuvert(b);
  const mur = MURS[[...b.slug].reduce((n, c) => n + c.charCodeAt(0), 0) % MURS.length];
  const lieu = [[t.zone, nomDe(zones.find((z) => z.id === b.zone_id), l)], [t.allee, b.allee], [t.numero, b.numero], [t.repere, b.repere]].filter(([, v]) => v);

  return (
    <>
      <Entete retour="/recherche?type=boutiques" />
      <Vue cible={cible} />
      <section style={{ "--mur": mur } as React.CSSProperties} className="bg-indigo-clair pt-4">
        <div className="zankwaye" />
        <div className="enduit px-4 pt-4 text-center text-white">
          <h1 className="text-3xl font-bold">{b.nom}</h1>
          <p className="mb-4 mt-2 flex flex-wrap items-center justify-center gap-2">
            {b.verifiee && <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-bold text-feuille"><BadgeCheck size={22} aria-hidden />{t.verifiee}</span>}
            {b.exemple && <Etiquette className="text-sm!">{t.exemple}</Etiquette>}
          </p>
          <img src={urlPhoto(b.photo)} alt="" width={176} height={192} className="mx-auto h-48 w-44 rounded-b-none! arche border-6 border-b-0 border-ocre-clair bg-white object-cover" />
        </div>
        <div className="frise bg-encre/85" />
      </section>

      <main className="mx-auto grid max-w-5xl gap-6 px-4 pt-5 md:grid-cols-[20rem_1fr] md:items-start">
        <div className="grid gap-5">
          <div>
            <p className="font-bold text-indigo">{nomDe(categories.find((c) => c.id === b.categorie_id), l)}</p>
            <p className="wrap-break-word">{b.description}</p>
          </div>
          <div className="grid gap-3">
            <BoutonsContact cible={cible} telephone={b.telephone} whatsapp={b.whatsapp ?? b.telephone} message={t.messageBoutique} t={{ appeler: t.appeler, whatsapp: t.whatsapp }} />
            <p className="text-center text-ombre">{b.exemple ? t.avisExemple : telLisible(b.telephone)}</p>
            <div className="grid grid-cols-2 gap-3">
              <BoutonFavori favori={favoriBoutique(b, categories, l)} t={{ garder: t.garder, garde: t.garde }} />
              <BoutonPartager cible={cible} titre={b.nom} t={{ partager: t.partager, lienCopie: t.lienCopie }} />
            </div>
          </div>
          <section className="rounded-2xl border-2 border-sable bg-white p-4">
            <h2 className="flex items-center gap-2 text-lg font-bold"><MapPin size={26} className="text-terre" aria-hidden />{t.ou}</h2>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">{lieu.map(([k, v]) => <div key={k} className="contents"><dt className="text-ombre">{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
            <h2 className="mt-4 flex items-center gap-2 text-lg font-bold"><Clock size={26} className="text-terre" aria-hidden />{t.horaires}
              <span className={`ml-auto rounded-full px-3 py-0.5 text-base text-white ${ouvert ? "bg-feuille" : "bg-ombre"}`}>{ouvert ? t.ouvert : t.ferme}</span></h2>
            <p className="mt-2">{b.jours.length === 7 ? t.tousJours : t.jours.filter((_, i) => b.jours.includes(i + 1)).join(", ")}<br /><b>{b.ouvre.slice(0, 5)} – {b.ferme.slice(0, 5)}</b></p>
          </section>
        </div>
        <section>
          <h2 className="mb-3 text-2xl font-bold">{t.produits}</h2>
          {produits.length ? <GrilleProduits liste={produits} t={t} /> : <p className="text-ombre">{t.aucunProduit}</p>}
          <a href={`/boutique/${b.slug}/affiche`} className="bouton mt-6 w-full border-2 border-sable bg-white text-indigo"><QrCode size={24} aria-hidden />QR code</a>
          <div className="mt-3"><Signaler cible={cible} t={{ signaler: t.signaler, titre: t.signalerTitre, motifs: t.motifs, detail: t.detail, envoyer: t.envoyer, merci: t.merci, echec: t.echec }} /></div>
        </section>
      </main>
    </>
  );
}
