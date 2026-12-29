"use server";
import { estUuid } from "./catalogue";
import { DEMO } from "./config";
import { anonyme } from "./supabase";

const MOTIFS = ["arnaque", "interdit", "prix", "photo", "autre"];

export async function signaler(cible: { boutique: string; produit?: string }, motif: string, detail: string): Promise<boolean> {
  if (DEMO || !MOTIFS.includes(motif) || !estUuid(cible?.produit ?? cible?.boutique)) return false;
  const { error } = await anonyme().from("signalements").insert({
    ...(cible.produit ? { produit_id: cible.produit } : { boutique_id: cible.boutique }), motif, detail: String(detail).slice(0, 500),
  });
  return !error;
}
