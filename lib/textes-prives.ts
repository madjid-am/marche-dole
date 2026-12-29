import type { Langue } from "./types";

// Textes des espaces commerçant et administrateur.
const fr = {
  // connexion
  connexionTitre: "Ouvrir ma boutique", connexionAide: "Entrez votre numéro. Vous recevrez un code par SMS.",
  tel: "Numéro de téléphone", recevoirCode: "Recevoir le code", code: "Code reçu", codeAide: (n: string) => `Code envoyé au ${n}`,
  valider: "Valider", changerNumero: "Changer de numéro", deconnexion: "Se déconnecter",
  demo: "L'espace commerçant s'active quand Supabase est configuré. Suivez docs/GUIDE-MISE-EN-LIGNE.md.",
  e_tel: "Numéro incorrect. Écrivez 8 chiffres.", e_code: "Code incorrect ou expiré.", e_sms: "Le SMS n'est pas parti. Attendez une minute et réessayez.",
  // boutique
  creerBoutique: "Créer ma boutique", modifierBoutique: "Modifier ma boutique", photoBoutique: "Photo ou logo",
  nomBoutique: "Nom de la boutique", categorie: "Catégorie", choisir: "Choisir…", description: "Description", facultatif: "facultatif",
  zone: "Zone du marché", allee: "Allée", numero: "Numéro", repere: "Point de repère", repereEx: "Ex. : près du grand neem",
  telBoutique: "Téléphone pour les clients", whatsapp: "WhatsApp, si différent", jours: "Jours ouverts", ouvre: "Ouvre à", ferme: "Ferme à",
  enregistrer: "Enregistrer", patience: "Un instant…",
  etats: { en_attente: "En attente de validation", validee: "En ligne", suspendue: "Suspendue" },
  etatAide: { en_attente: "Ajoutez vos produits dès maintenant. Ils seront visibles quand l'administrateur aura validé la boutique.", validee: "", suspendue: "Votre boutique n'est plus visible. Contactez l'administrateur du marché." },
  voirVitrine: "Voir ma vitrine", affiche: "Mon affiche QR",
  // produits
  mesProduits: "Mes produits", ajouter: "Ajouter un produit", modifierProduit: "Modifier le produit", ajouterPhoto: "Photo", photoPrincipale: "La première photo est la principale.",
  nomProduit: "Nom du produit", nomProduitEx: "Ex. : Riz parfumé, sac de 25 kg", prix: "Prix (FCFA)", aDiscuter: "Prix à discuter",
  plusDetails: "Plus de détails", autresNoms: "Autres noms", autresNomsEx: "Ex. : shinkafa",
  publier: "Publier", epuise: "Épuisé", disponible: "Disponible", marquerEpuise: "Marquer épuisé", remettre: "Remettre en vente",
  modifier: "Modifier", supprimer: "Supprimer", confirmer: "Supprimer pour toujours ?", oui: "Oui, supprimer", non: "Non",
  aucunProduit: "Aucun produit. Ajoutez le premier : une photo, un nom, un prix.",
  vues: "Vues", contacts: "Contacts", trenteJours: "30 derniers jours", masque: "Masqué par l'administrateur",
  // erreurs
  e_nom: "Écrivez un nom (2 lettres au moins).", e_categorie: "Choisissez une catégorie.", e_zone: "Choisissez une zone.",
  e_prix: "Écrivez un prix, ou cochez « Prix à discuter ».", e_photo: "Photo refusée. Essayez une autre photo.", e_heures: "L'heure de fermeture doit être après l'ouverture.", e_jours: "Choisissez au moins un jour.",
  e_session: "Reconnectez-vous puis réessayez.", e_serveur: "Pas enregistré. Vérifiez la connexion et réessayez.",
  // administration
  admin: "Administration", tableau: "Résumé", boutiques: "Boutiques", categories: "Catégories", zones: "Zones", signalements: "Signalements",
  enAttente: "À valider", produits: "Produits", visites: "Visites", jour: "Jour", quatorze: "14 derniers jours",
  validerB: "Valider", suspendre: "Suspendre", remettreB: "Remettre en ligne", verifier: "Donner le badge vérifié", retirerVerif: "Retirer le badge vérifié",
  mettreVedette: "Mettre en vedette", retirerVedette: "Retirer de la vedette", toutesB: "Toutes", details: "Détails",
  masquer: "Masquer", afficher: "Afficher", traite: "Marquer traité", aucunSignalement: "Aucun signalement à traiter.", aucuneBoutique: "Aucune boutique ici.",
  nomFr: "Nom en français", nomHa: "Nom en haoussa", icone: "Dessin", ordre: "Ordre", nouvelle: "Ajouter", utilisee: "Impossible : des boutiques ou des produits l'utilisent encore.",
  supprimerExemples: (n: number) => `Supprimer les ${n} boutiques d'exemple`, produitS: "Produit", boutiqueS: "Boutique", retour: "Retour", telephone: "Téléphone",
};

const ha: typeof fr = {
  connexionTitre: "Buɗe shagona", connexionAide: "Shigar da lambar wayarka. Za a aiko maka da lambar sirri ta SMS.",
  tel: "Lambar waya", recevoirCode: "Aiko mini da lambar", code: "Lambar da aka aiko", codeAide: (n) => `An aika lamba zuwa ${n}`,
  valider: "Tabbatar", changerNumero: "Canza lambar waya", deconnexion: "Fita",
  demo: "Ɓangaren ɗan kasuwa zai yi aiki idan an haɗa Supabase. Duba docs/GUIDE-MISE-EN-LIGNE.md.",
  e_tel: "Lambar ba daidai ba ce. Rubuta lambobi 8.", e_code: "Lambar ba daidai ba ce, ko lokacinta ya wuce.", e_sms: "SMS bai tafi ba. Jira minti ɗaya, sannan ka sake gwadawa.",
  creerBoutique: "Buɗe sabon shago", modifierBoutique: "Gyara shagona", photoBoutique: "Hoto ko tambari",
  nomBoutique: "Sunan shago", categorie: "Nau'in kaya", choisir: "Zaɓi…", description: "Bayani", facultatif: "ba dole ba",
  zone: "Wuri a kasuwa", allee: "Layi", numero: "Lamba", repere: "Alamar wuri", repereEx: "Misali: kusa da babbar bishiya",
  telBoutique: "Wayar da abokan ciniki za su kira", whatsapp: "WhatsApp, idan daban ne", jours: "Ranakun buɗewa", ouvre: "Ana buɗewa", ferme: "Ana rufewa",
  enregistrer: "Ajiye", patience: "Ɗan jira…",
  etats: { en_attente: "Ana jiran amincewa", validee: "Yana kan layi", suspendue: "An dakatar" },
  etatAide: { en_attente: "Za ka iya saka kaya yanzu. Za a gan su idan an amince da shagon.", validee: "", suspendue: "Ba a ganin shagonka yanzu. Tuntuɓi mai kula da kasuwa." },
  voirVitrine: "Duba shagona", affiche: "Takardar QR ɗina",
  mesProduits: "Kayana", ajouter: "Saka sabon kaya", modifierProduit: "Gyara kaya", ajouterPhoto: "Hoto", photoPrincipale: "Hoton farko shi ne babba.",
  nomProduit: "Sunan kaya", nomProduitEx: "Misali: Shinkafa, buhu na kilo 25", prix: "Farashi (FCFA)", aDiscuter: "A yi ciniki",
  plusDetails: "Ƙarin bayani", autresNoms: "Wasu sunaye", autresNomsEx: "Misali: riz",
  publier: "Wallafa", epuise: "Ya ƙare", disponible: "Akwai", marquerEpuise: "Ya ƙare", remettre: "Akwai kuma",
  modifier: "Gyara", supprimer: "Goge", confirmer: "A goge har abada?", oui: "I, a goge", non: "A'a",
  aucunProduit: "Babu kaya tukuna. Saka na farko: hoto, suna, farashi.",
  vues: "Kallo", contacts: "Kira da saƙo", trenteJours: "Kwanaki 30 da suka wuce", masque: "Mai kula ya ɓoye shi",
  e_nom: "Rubuta suna (aƙalla haruffa 2).", e_categorie: "Zaɓi nau'in kaya.", e_zone: "Zaɓi wuri.",
  e_prix: "Rubuta farashi, ko zaɓi « A yi ciniki ».", e_photo: "Ba a karɓi hoton ba. Gwada wani hoto.", e_heures: "Lokacin rufewa ya zama bayan na buɗewa.", e_jours: "Zaɓi aƙalla rana ɗaya.",
  e_session: "Sake shiga, sannan ka gwada.", e_serveur: "Ba a ajiye ba. Duba intanet, sannan ka sake gwadawa.",
  admin: "Gudanarwa", tableau: "Taƙaitawa", boutiques: "Shaguna", categories: "Nau'o'i", zones: "Wurare", signalements: "Rahotanni",
  enAttente: "Masu jira", produits: "Kaya", visites: "Ziyara", jour: "Rana", quatorze: "Kwanaki 14 da suka wuce",
  validerB: "Amince", suspendre: "Dakatar", remettreB: "Mayar kan layi", verifier: "Ba da alamar tabbaci", retirerVerif: "Cire alamar tabbaci",
  mettreVedette: "Saka cikin fitattu", retirerVedette: "Cire daga fitattu", toutesB: "Duka", details: "Cikakken bayani",
  masquer: "Ɓoye", afficher: "Nuna", traite: "An gama", aucunSignalement: "Babu rahoto da ke jira.", aucuneBoutique: "Babu shago a nan.",
  nomFr: "Suna da Faransanci", nomHa: "Suna da Hausa", icone: "Zane", ordre: "Tsari", nouvelle: "Ƙara", utilisee: "Ba zai yiwu ba: akwai shaguna ko kaya da ke amfani da shi.",
  supprimerExemples: (n) => `Goge shaguna ${n} na misali`, produitS: "Kaya", boutiqueS: "Shago", retour: "Koma baya", telephone: "Waya",
};

export const textesPrives: Record<Langue, typeof fr> = { fr, ha };
export type CleErreur = Extract<keyof typeof fr, `e_${string}`> | "utilisee";
