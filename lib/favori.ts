import { nomDe, prixFCFA, urlPhoto } from "./format";
import type { Textes } from "./textes";
import type { Boutique, CarteP, Categorie, Favori, Langue } from "./types";

export const favoriProduit = (p: Pick<CarteP, "id" | "nom" | "prix" | "photo">, t: Textes): Favori =>
  ({ type: "produit", id: p.id, url: `/produit/${p.id}`, nom: p.nom, sous: p.prix === null ? t.prixDiscuter : prixFCFA(p.prix), photo: urlPhoto(p.photo, true) });

export const favoriBoutique = (b: Boutique, categories: Categorie[], l: Langue): Favori =>
  ({ type: "boutique", id: b.id, url: `/boutique/${b.slug}`, nom: b.nom, sous: nomDe(categories.find((c) => c.id === b.categorie_id), l), photo: urlPhoto(b.photo, true) });
