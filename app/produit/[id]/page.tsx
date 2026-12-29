/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, CircleCheck, CircleX, MapPin } from "lucide-react";
import { Etiquette, GrilleProduits } from "@/components/cartes";
import { BoutonPartager, BoutonsContact, Signaler, Vue } from "@/components/contact";
import { Entete } from "@/components/entete";
import { BoutonFavori } from "@/components/favoris";
import { lireProduit, produitsDe, referentiel } from "@/lib/catalogue";
import { favoriProduit } from "@/lib/favori";
import { nomDe, prixFCFA, urlPhoto } from "@/lib/format";
import { langue } from "@/lib/langue";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await lireProduit((await params).id);
  if (!p) return {};
  const description = `${p.prix === null ? "Prix à discuter" : prixFCFA(p.prix)} · ${p.boutique.nom}. ${p.description}`.slice(0, 200);
  const photo = p.photos[0]?.chemin;
  return { title: p.nom, description, openGraph: { title: p.nom, description, ...(photo && !photo.endsWith(".svg") ? { images: [urlPhoto(photo)] } : {}) } };
}

export default async function FicheProduit({ params }: Props) {
  const p = await lireProduit((await params).id);
  if (!p) notFound();
  const b = p.boutique;
  const [{ l, t }, { zones }, tous] = await Promise.all([langue(), referentiel(), produitsDe(b, 9)]);
  const autres = tous.filter((x) => x.id !== p.id).slice(0, 4);
  const cible = { boutique: b.id, produit: p.id };
  const photos = p.photos.length ? p.photos : [{ id: "0", chemin: null }];

  return (
    <>
      <Entete retour={`/boutique/${b.slug}`} />
      <Vue cible={cible} />
      <main className="mx-auto grid max-w-5xl gap-6 md:grid-cols-2 md:px-4 md:pt-6">
        <div className="relative md:self-start">
          <div className="flex snap-x snap-mandatory overflow-x-auto md:rounded-2xl">
            {photos.map((f, i) => <img key={f.id} src={urlPhoto(f.chemin)} alt={`${t.photo} ${i + 1} : ${p.nom}`} width={800} height={800} loading={i ? "lazy" : "eager"}
              className="aspect-square max-h-[62vh] w-full shrink-0 snap-center object-cover" />)}
          </div>
          {p.exemple && <Etiquette className="absolute left-3 top-3 text-sm!">{t.exemple}</Etiquette>}
          {photos.length > 1 && <Etiquette className="absolute bottom-3 right-3 text-sm!">{photos.length} {t.photo.toLowerCase()}s ›</Etiquette>}
        </div>

        <div className="grid content-start gap-5 px-4 md:px-0">
          <div>
            <h1 className="text-2xl font-bold">{p.nom}</h1>
            <p className="mt-1 text-3xl font-bold leading-tight text-indigo">{p.prix === null ? t.prixDiscuter : prixFCFA(p.prix)}</p>
            <p className={`mt-2 flex items-center gap-2 font-bold ${p.disponible ? "text-feuille" : "text-terre"}`}>
              {p.disponible ? <CircleCheck size={24} aria-hidden /> : <CircleX size={24} aria-hidden />}{p.disponible ? t.disponible : t.epuise}</p>
          </div>
          <div className="grid gap-3">
            <BoutonsContact cible={cible} telephone={b.telephone} whatsapp={b.whatsapp ?? b.telephone} message={t.message(p.nom)} t={{ appeler: t.appeler, whatsapp: t.whatsapp }} />
            {b.exemple && <p className="text-center text-ombre">{t.avisExemple}</p>}
            <div className="grid grid-cols-2 gap-3">
              <BoutonFavori favori={favoriProduit({ ...p, photo: photos[0].chemin }, t)} t={{ garder: t.garder, garde: t.garde }} />
              <BoutonPartager cible={cible} titre={p.nom} t={{ partager: t.partager, lienCopie: t.lienCopie }} />
            </div>
          </div>
          {p.description && <div><h2 className="font-bold">{t.description}</h2><p className="whitespace-pre-line wrap-break-word">{p.description}</p></div>}
          <a href={`/boutique/${b.slug}`} className="flex items-center gap-3 rounded-2xl bg-ocre-clair p-3">
            <img src={urlPhoto(b.photo, true)} alt="" width={70} height={80} loading="lazy" className="arche h-20 w-17 object-cover" />
            <span className="min-w-0">
              <span className="flex items-center gap-1 text-lg font-bold leading-tight">{b.nom}{b.verifiee && <BadgeCheck size={22} className="shrink-0 text-feuille" aria-label={t.verifiee} />}</span>
              <span className="flex items-center gap-1"><MapPin size={18} aria-hidden className="shrink-0" />{nomDe(zones.find((z) => z.id === b.zone_id), l)}</span>
              <span className="font-bold text-indigo underline underline-offset-4">{t.voirBoutique}</span>
            </span>
          </a>
          <Signaler cible={cible} t={{ signaler: t.signaler, titre: t.signalerTitre, motifs: t.motifs, detail: t.detail, envoyer: t.envoyer, merci: t.merci, echec: t.echec }} />
        </div>
        {autres.length > 0 && <section className="px-4 md:col-span-2 md:px-0"><h2 className="mb-3 text-xl font-bold">{t.memeBoutique}</h2><GrilleProduits liste={autres} t={t} /></section>}
      </main>
    </>
  );
}
