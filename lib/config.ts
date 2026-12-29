export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_CLE = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
/** Sans Supabase, l'application montre les exemples en lecture seule. */
export const DEMO = !SUPABASE_URL || !SUPABASE_CLE;
export const NOM = "Marché Dolé en ligne";
export const PAR_PAGE = 24;
export const MAX_PHOTOS = 4;
