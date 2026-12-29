# Marché Dolé en ligne

Le grand marché de Zinder dans un téléphone : chercher un produit, voir une boutique, appeler ou écrire au commerçant.

- [Mettre en ligne](docs/GUIDE-MISE-EN-LIGNE.md) : le guide pas à pas
- [Écrans et base de données](docs/ECRANS-ET-SCHEMA.md) : la structure, la sécurité, les évolutions prévues

## Lancer sur un ordinateur

```bash
npm install
```

```bash
npm run dev
```

Puis ouvrir http://localhost:3000. Sans Supabase, l'application est en **démonstration** : visite seule, avec 10 boutiques et 40 produits d'exemple. Les espaces commerçant et administrateur s'activent quand `.env.local` est rempli (modèle : `.env.example`).

Le hors-connexion et l'installation ne fonctionnent qu'en version finale : `npm run build`, puis `npm start`.

## Où trouver quoi

| Dossier | Contenu |
|---|---|
| `app/` | les pages : visiteur, `commercant/`, `admin/` |
| `components/` | cartes, boutons, formulaires |
| `lib/textes.ts`, `lib/textes-prives.ts` | tous les textes, en français et en haoussa |
| `lib/catalogue.ts` | lectures du visiteur |
| `lib/actions-*.ts` | écritures : visiteur, commerçant, administrateur |
| `supabase/` | la base de données et les exemples |
| `public/sw.js` | le fonctionnement hors connexion |

Vérifier le code : `npm run typecheck` et `npm run lint`.
Dessins et exemples se régénèrent avec `npm run illustrations` et `npm run exemples`.

Police Andika © SIL International, licence OFL (`app/polices/OFL.txt`).
