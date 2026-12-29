# Mettre « Marché Dolé en ligne » sur Internet

Il faut trois comptes : **GitHub** (le code), **Supabase** (les données), **Vercel** (le site). Plus un service d'envoi de SMS. Les noms des menus peuvent changer un peu avec le temps.

## 1. La base de données (Supabase)

1. Sur [supabase.com](https://supabase.com), créez un projet. Choisissez une région en Europe de l'Ouest, la plus proche du Niger. Gardez bien le mot de passe.
2. Ouvrez **SQL Editor**, collez tout le fichier `supabase/1-schema.sql`, puis **Run**.
3. Pour commencer avec les exemples, faites de même avec `supabase/2-exemples.sql`.
4. Dans les réglages du projet, partie **API**, notez l'**URL du projet** et la clé publique (**anon** ou **publishable**). N'utilisez jamais la clé `service_role` ou `secret` dans l'application.

## 2. Les codes par SMS

1. Dans Supabase : **Authentication → Sign In / Providers → Phone**, activez le téléphone.
2. **Pour essayer sans payer**, remplissez les numéros de test, par exemple `22790000001=123456`. Ce numéro se connectera avec le code 123456, sans SMS. Retirez-le avant l'ouverture au public.
3. **Pour de vrai**, choisissez un fournisseur (Twilio, par exemple) et entrez ses clés. Chaque SMS est payant : vérifiez d'abord le tarif vers le Niger, et testez la réception avec les opérateurs locaux.
4. Dans **Authentication → Rate Limits**, vérifiez le nombre de SMS par heure, et fixez un plafond de dépenses chez le fournisseur.

## 3. Le site (Vercel)

1. Mettez le dossier du projet dans un dépôt GitHub privé.
2. Sur [vercel.com](https://vercel.com) : **Add New → Project**, puis choisissez ce dépôt.
3. Dans **Environment Variables**, ajoutez :

   | Nom | Valeur |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | l'URL du projet Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | la clé publique |
   | `NEXT_PUBLIC_SITE_URL` | l'adresse du site, par exemple `https://marchedole.com`, sans `/` à la fin |

4. Cliquez sur **Deploy**. Après toute modification de ces valeurs, relancez un déploiement.

**Important :** choisissez l'adresse définitive avant d'imprimer les QR codes. Ils contiennent cette adresse.

## 4. Devenir administrateur

1. Sur le site, touchez **Ma boutique** et connectez-vous avec votre numéro.
2. Dans Supabase, **SQL Editor**, avec votre numéro :

```sql
update public.utilisateurs set role = 'admin' where telephone = '+22790123456';
```

3. Rouvrez **Ma boutique** : le bouton **Administration** apparaît.

## 5. Avant d'ouvrir au public

- [ ] Remplacer les **zones** par les vrais noms du marché (Administration → Zones).
- [ ] Faire relire le **haoussa** par une personne de Zinder (`lib/textes.ts`, `lib/textes-prives.ts`, catégories).
- [ ] Inscrire une vraie boutique, la valider, essayer Appeler et WhatsApp.
- [ ] Imprimer une affiche et scanner son QR code avec un téléphone.
- [ ] Essayer sur un téléphone d'entrée de gamme, avec le réseau du marché.
- [ ] Retirer les numéros de test, puis supprimer les exemples (bouton en bas du tableau de bord).

## 6. Installer sur un téléphone

Ouvrir le site dans Chrome, puis toucher **Installer l'application** en bas de l'accueil, ou le menu ⋮ → **Ajouter à l'écran d'accueil**.

## 7. Chaque semaine

- Valider les nouvelles boutiques et traiter les signalements.
- Surveiller la dépense de SMS.
- Vérifier les conditions des offres gratuites : Supabase met en pause un projet gratuit inactif, et l'offre gratuite de Vercel est réservée à un usage non commercial.
- Sauvegarder la base (Supabase → **Database → Backups**, selon l'offre).
