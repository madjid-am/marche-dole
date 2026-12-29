import { SUPABASE_URL } from "./config";
import type { Boutique, Langue, Reference } from "./types";

export const nomDe = (r: Reference | undefined, l: Langue) => (r ? (l === "ha" ? r.nom_ha : r.nom_fr) : "");

export const prixFCFA = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;

/** +22790123456 → +227 90 12 34 56 */
export const telLisible = (t: string) => t.replace(/^\+227(\d\d)(\d\d)(\d\d)(\d\d)$/, "+227 $1 $2 $3 $4");

/** Accepte « 90 12 34 56 », « +227… » ou « 00227… » ; rend null si le numéro n'est pas nigérien. */
export function lireTelephone(saisie: string): string | null {
  const n = saisie.replace(/\D/g, "").replace(/^(00)?227(?=\d{8}$)/, "");
  return /^[02789]\d{7}$/.test(n) ? `+227${n}` : null;
}

export function urlPhoto(chemin: string | null, mini = false): string {
  if (!chemin) return "/exemples/sans-photo.svg";
  if (chemin.startsWith("/exemples/")) return chemin;
  const c = mini ? chemin.replace(/(\.\w+)$/, "-mini$1") : chemin;
  return `${SUPABASE_URL}/storage/v1/object/public/photos/${c.split("/").map(encodeURIComponent).join("/")}`;
}

/** Ouverture à l'heure de Niamey. */
export function estOuvert(b: Pick<Boutique, "jours" | "ouvre" | "ferme">, maintenant = new Date()): boolean {
  const local = new Date(maintenant.getTime() + 3600e3); // UTC+1, sans heure d'été
  const h = local.toISOString().slice(11, 16);
  return b.jours.includes(local.getUTCDay() || 7) && h >= b.ouvre.slice(0, 5) && h < b.ferme.slice(0, 5);
}
