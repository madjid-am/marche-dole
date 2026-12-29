export type Langue = "fr" | "ha";
export type Reference = { id: number; nom_fr: string; nom_ha: string; ordre: number };
export type Categorie = Reference & { icone: string };
export type Zone = Reference;

export type Boutique = {
  id: string; slug: string; nom: string; description: string; photo: string | null;
  categorie_id: number; zone_id: number; allee: string | null; numero: string | null; repere: string | null;
  telephone: string; whatsapp: string | null; jours: number[]; ouvre: string; ferme: string;
  statut: "en_attente" | "validee" | "suspendue"; verifiee: boolean; vedette: boolean; exemple: boolean;
};

export type Produit = {
  id: string; boutique_id: string; categorie_id: number; nom: string; description: string; mots_cles: string;
  prix: number | null; disponible: boolean; masque: boolean; exemple: boolean; cree_le: string;
  photos: Photo[];
};
export type Photo = { id: string; chemin: string; ordre: number };

/** Une ligne de la vue « catalogue » : juste ce qu'il faut pour une carte. */
export type CarteP = {
  id: string; nom: string; prix: number | null; disponible: boolean; exemple: boolean; photo: string | null;
  boutique_nom: string; boutique_slug: string; verifiee: boolean; zone_id: number; categorie_id: number;
};

export type Filtres = { q: string; categorie?: number; zone?: number; min?: number; max?: number; dispo: boolean; page: number };

/** Copie gardée dans le téléphone pour rester lisible hors connexion. */
export type Favori = { type: "produit" | "boutique"; id: string; url: string; nom: string; sous: string; photo: string | null };
