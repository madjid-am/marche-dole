import type { MetadataRoute } from "next";
import { NOM } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: NOM, short_name: "Marché Dolé", lang: "fr", start_url: "/", display: "standalone",
    description: "Le grand marché de Zinder dans votre téléphone.",
    background_color: "#fbf8f2", theme_color: "#1a2355", categories: ["shopping"],
    icons: [
      { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
