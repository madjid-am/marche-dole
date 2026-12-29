import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { DEMO, SUPABASE_CLE, SUPABASE_URL } from "./config";
import type { Boutique } from "./types";

const options = { auth: { persistSession: false, autoRefreshToken: false } };

/** Lecture publique du catalogue, gardée 60 s par le serveur : moins d'attente, moins de requêtes. */
export const lecture = () => createClient(SUPABASE_URL, SUPABASE_CLE, {
  ...options,
  global: { fetch: (url, init) => fetch(url, { ...init, next: { revalidate: 60, tags: ["catalogue"] } }) },
});

/** Écriture anonyme (statistiques, signalements), jamais mise en cache. */
export const anonyme = () => createClient(SUPABASE_URL, SUPABASE_CLE, {
  ...options, global: { fetch: (url, init) => fetch(url, { ...init, cache: "no-store" }) },
});

/** Client au nom de la personne connectée : la base applique ses droits. */
export async function connecte() {
  const bocal = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_CLE, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !SUPABASE_URL.startsWith("http://localhost") },
    cookies: {
      getAll: () => bocal.getAll(),
      setAll: (liste) => {
        try { liste.forEach(({ name, value, options }) => bocal.set(name, value, options)); }
        catch { /* rendu de page : proxy.ts a déjà renouvelé la session */ }
      },
    },
  });
}

export const session = cache(async () => {
  if (DEMO) return null;
  const sb = await connecte();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return null;
  const { data } = await sb.from("utilisateurs").select("role, telephone").eq("id", user.id).single();
  return { sb, id: user.id, telephone: (data?.telephone ?? "") as string, admin: data?.role === "admin" };
});

export async function exigerCommercant() {
  const s = await session();
  if (!s) redirect("/commercant/connexion");
  const { data } = await s.sb.from("boutiques").select("*").eq("proprietaire_id", s.id).maybeSingle();
  return { ...s, boutique: data as Boutique | null };
}

export async function exigerAdmin() {
  const s = await session();
  if (!s) redirect("/commercant/connexion");
  if (!s.admin) redirect("/commercant");
  return s;
}
