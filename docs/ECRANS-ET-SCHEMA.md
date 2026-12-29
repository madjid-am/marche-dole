# Écrans et base de données

## Écrans

| Visiteur (sans compte) | |
|---|---|
| `/` | recherche, catégories, boutiques en vedette, nouveautés |
| `/categories` | toutes les catégories |
| `/recherche` | produits ou boutiques ; filtres catégorie, zone, prix, disponibilité |
| `/produit/…` | photos, prix, Appeler, WhatsApp, favori, partage, signalement |
| `/boutique/nom-de-la-boutique` | la vitrine, à l'adresse unique et définitive |
| `/boutique/…/affiche` | affiche avec QR code, à imprimer |
| `/favoris` | gardés dans le téléphone, et sur le compte si la personne est connectée |
| `/hors-ligne` | affichée quand une page n'a jamais été ouverte |

| Commerçant | |
|---|---|
| `/commercant/connexion` | numéro +227, puis code reçu par SMS |
| `/commercant` | état de la boutique, vues et contacts, produits |
| `/commercant/boutique` | créer ou modifier la vitrine |
| `/commercant/produits/…` | ajouter ou modifier un produit |

| Administrateur | |
|---|---|
| `/admin` | tableau de bord, suppression des exemples |
| `/admin/boutiques` | valider, suspendre, supprimer, badge vérifié, vedette, masquer un produit |
| `/admin/signalements` | traiter les annonces signalées |
| `/admin/categories`, `/admin/zones` | ajouter, renommer, ordonner, supprimer |

## Base de données

```
utilisateurs 1──1 boutiques 1──n produits 1──n photos
                   │    │         │
            zones ─┘    └─ categories ─┘
favoris       utilisateur → produit ou boutique
signalements  produit ou boutique, motif, état
statistiques  jour + type + boutique + produit → nombre
```

| Table | L'essentiel |
|---|---|
| `utilisateurs` | téléphone, langue, rôle (`commercant` ou `admin`) |
| `boutiques` | nom, description, photo, catégorie, zone, allée, numéro, repère, téléphones, horaires, statut, vérifiée, vedette |
| `produits` | nom, autres noms (haoussa…), prix en FCFA entiers (vide = à discuter), disponible, masqué |
| `photos` | jusqu'à 4 par produit ; chaque photo a une miniature |
| `categories`, `zones` | noms français et haoussa, ordre |
| `favoris`, `signalements`, `statistiques` | voir le schéma |

## Sécurité

Les règles sont dans la base (`supabase/1-schema.sql`), pas seulement dans l'application :

- un commerçant ne lit et ne modifie que sa boutique, ses produits et ses photos ;
- il ne peut pas se valider, se donner le badge, ni devenir administrateur ;
- une boutique en attente ou suspendue est invisible au public ;
- les signalements et le tableau de bord sont réservés à l'administrateur ;
- les pages privées ne sont jamais gardées hors connexion (téléphones partagés).

À savoir : les compteurs de vues et de contacts sont ouverts aux visiteurs anonymes. Ils donnent une tendance, pas une preuve.

## Évolutions prévues (hors version 1)

Rien n'est à refaire : les prix sont des nombres entiers en FCFA, et chaque produit, boutique et utilisateur a un identifiant stable. On ajoutera :

| Besoin | Tables à créer |
|---|---|
| Commandes | `commandes` (client, boutique, statut, total), `lignes_commande` (produit, quantité, **prix au moment de l'achat**) |
| Paiement mobile | `paiements` (commande, opérateur, référence, montant, statut), écrite uniquement par le serveur |
| Livraison | `livraisons` (commande, adresse, livreur, statut) |
| Avis clients | `avis` (utilisateur, boutique, note 1 à 5, texte, statut de modération), un seul par client et par boutique |

Les boutons de contact sont regroupés dans `components/contact.tsx` : c'est là que viendra « Commander ».
