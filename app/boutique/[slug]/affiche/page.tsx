/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import QRCode from "qrcode";
import { Entete } from "@/components/entete";
import { Imprimer } from "@/components/imprimer";
import { lireBoutique, referentiel } from "@/lib/catalogue";
import { NOM } from "@/lib/config";
import { nomDe, telLisible } from "@/lib/format";
import { langue } from "@/lib/langue";
import { textes } from "@/lib/textes";

export const metadata: Metadata = { title: "Affiche", robots: { index: false } };

export default async function Affiche({ params }: { params: Promise<{ slug: string }> }) {
  const b = await lireBoutique((await params).slug);
  if (!b) notFound();
  const [h, { t }, { zones }] = await Promise.all([headers(), langue(), referentiel()]);
  const site = process.env.NEXT_PUBLIC_SITE_URL || `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const url = `${site}/boutique/${b.slug}`;
  const qr = await QRCode.toDataURL(url, { width: 900, margin: 2, errorCorrectionLevel: "Q", color: { dark: "#1a2355", light: "#ffffff" } });
  const zone = zones.find((z) => z.id === b.zone_id);
  return (
    <>
      <Entete retour={`/boutique/${b.slug}`} />
      <main className="mx-auto max-w-md px-4 pt-5 print:max-w-none print:p-0">
        <div className="overflow-hidden rounded-2xl border-2 border-sable bg-white text-center print:rounded-none print:border-0 print:[print-color-adjust:exact]">
          <div className="bg-indigo-nuit pt-4"><div className="zankwaye" />
            <div className="enduit px-4 pb-4 pt-2 text-white"><p className="text-3xl font-bold print:text-5xl">{b.nom}</p></div><div className="frise bg-terre-nuit" /></div>
          <div className="p-5">
            <p className="text-xl font-bold leading-tight print:text-3xl">{textes.fr.affiche}</p>
            <p lang="ha" className="mt-1 leading-tight text-ombre print:text-xl">{textes.ha.affiche}</p>
            <img src={qr} alt={`QR code : ${url}`} width={900} height={900} className="mx-auto w-full max-w-72 print:max-w-[12cm]" />
            <p className="text-sm break-all">{url.replace(/^https?:\/\//, "")}</p>
            <p className="mt-3 font-bold print:text-2xl">{b.exemple ? textes.fr.exemple : telLisible(b.telephone)}</p>
            <p>{[nomDe(zone, "fr"), b.allee, b.numero && `N° ${b.numero}`].filter(Boolean).join(" · ")}</p>
            <p className="mt-3 font-bold text-terre">{NOM}</p>
          </div>
        </div>
        <div className="sans-impression mt-4 grid gap-3">
          <Imprimer texte={t.imprimer} />
          <a href={qr} download={`qr-${b.slug}.png`} className="bouton border-2 border-sable bg-white text-indigo"><Download size={24} aria-hidden />{t.telechargerQr}</a>
        </div>
      </main>
    </>
  );
}
