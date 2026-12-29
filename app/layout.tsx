import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { headers } from "next/headers";
import { HorsLigne } from "@/components/hors-ligne";
import { NavBas } from "@/components/nav-bas";
import { NOM } from "@/lib/config";
import { langue } from "@/lib/langue";
import "./globals.css";

// Andika : police conçue pour les nouveaux lecteurs, avec les lettres haoussa. 20 Ko par graisse.
const andika = localFont({
  src: [{ path: "./polices/andika-Regular.woff2", weight: "400" }, { path: "./polices/andika-Bold.woff2", weight: "700" }],
  variable: "--police", display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const h = await headers();
  const hote = h.get("host") ?? "localhost:3000";
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || `${h.get("x-forwarded-proto") ?? "http"}://${hote}`),
    title: { default: NOM, template: `%s · ${NOM}` },
    description: "Le grand marché de Zinder dans votre téléphone : trouvez un produit et contactez directement le commerçant.",
    openGraph: { siteName: NOM, type: "website", images: ["/icones/icone-512.png"] },
    icons: { icon: "/icones/icone-192.png", apple: "/icones/icone-192.png" },
    appleWebApp: { capable: true, title: "Marché Dolé" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = { themeColor: "#1a2355", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { l, t } = await langue();
  return (
    <html lang={l} className={andika.variable}>
      <body className="font-sans">
        <HorsLigne message={t.horsLigne} />
        <div className="pb-24">{children}</div>
        <NavBas t={{ accueil: t.accueil, chercher: t.chercher, favoris: t.favoris, maBoutique: t.maBoutique }} />
      </body>
    </html>
  );
}
