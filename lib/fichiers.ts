import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

const TYPES: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg" };

/** Envoie la photo et sa miniature, déjà compressées par le téléphone. Rend null si le fichier est refusé. */
export async function envoyerPhoto(sb: SupabaseClient, uid: string, photo: FormDataEntryValue, mini: FormDataEntryValue | undefined): Promise<string | null> {
  if (!(photo instanceof File) || !(mini instanceof File)) return null;
  const ext = TYPES[photo.type];
  if (!ext || mini.type !== photo.type || photo.size > 400_000 || mini.size > 100_000) return null;
  const base = `${uid}/${crypto.randomUUID()}`;
  const options = { contentType: photo.type, cacheControl: "31536000" };
  const r = await Promise.all([
    sb.storage.from("photos").upload(`${base}.${ext}`, photo, options),
    sb.storage.from("photos").upload(`${base}-mini.${ext}`, mini, options),
  ]);
  return r.some((x) => x.error) ? null : `${base}.${ext}`;
}

export async function effacerPhotos(sb: SupabaseClient, chemins: (string | null)[]) {
  const l = chemins.filter((c): c is string => !!c && !c.startsWith("/")).flatMap((c) => [c, c.replace(/(\.\w+)$/, "-mini$1")]);
  for (let i = 0; i < l.length; i += 100) await sb.storage.from("photos").remove(l.slice(i, i + 100));
}
