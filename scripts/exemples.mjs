// Produit donnees/exemples.json (mode démonstration) et supabase/2-exemples.sql.
// Lancer : npm run exemples
import { writeFileSync } from "node:fs";

// nom, slug, catégorie, zone, allée, numéro, repère, vérifiée, vedette, photo, description, produits
// produit : [nom, mots-clés (haoussa, autres noms), prix ou null, catégorie, dessin, description, disponible]
const B = [
  ["Céréales Hadiza", "cereales-hadiza", 1, 2, "Allée 1", "12", "Près du grand neem", 1, 1, "cereales", "Mil, riz, maïs et niébé, au détail ou par sac.", [
    ["Mil, sac de 100 kg", "hatsi gero millet", 28000, 1, "mil", "Mil propre et bien séché, récolte locale."],
    ["Riz parfumé, sac de 25 kg", "shinkafa rice", 14500, 1, "riz", "Riz long grain parfumé."],
    ["Niébé, la tia", "wake haricot beans", 1500, 1, "niebe", "Haricot niébé trié, vendu à la mesure (tia)."],
    ["Maïs, sac de 100 kg", "masara corn", 24000, 1, "mais", "Maïs jaune en grains.", 0]]],
  ["Épices Dolé", "epices-dole", 1, 1, "Allée 2", "4", "À gauche de l'entrée", 0, 0, "piment", "Oignons, piment, arachides et huile du pays.", [
    ["Oignons violets, 10 kg", "albasa galmi onion", 4000, 1, "oignon", "Oignons violets fermes, bonne conservation."],
    ["Piment séché, le sachet", "barkono tonka", 500, 1, "piment", "Piment rouge séché au soleil."],
    ["Arachides, la tia", "gyada cacahuète", 1000, 1, "arachide", "Arachides décortiquées à griller ou à cuisiner."],
    ["Huile d'arachide, 1 litre", "man gyada", 1500, 1, "huile", "Huile artisanale, bouteille d'un litre."]]],
  ["Tissus Sahel", "tissus-sahel", 2, 3, "Allée 3", "21", "Face à la fontaine", 1, 1, "tissu", "Wax, bazin et voiles pour toutes les fêtes.", [
    ["Pagne wax, 6 yards", "atampa zane tissu", 9000, 2, "tissu", "Pagne wax en coton, plusieurs motifs."],
    ["Bazin riche, 5 mètres", "shadda getzner", null, 2, "bazin", "Bazin brillant, plusieurs couleurs. Prix selon la qualité."],
    ["Voile hijab", "hijabi foulard", 3500, 2, "voile", "Tissu léger, taille unique."],
    ["Boubou homme brodé", "babbar riga kaftan", 25000, 2, "boubou", "Boubou avec broderie au col, tailles M à XXL."]]],
  ["Couture Zinariya", "couture-zinariya", 11, 3, "Allée 4", "7", "Derrière les tissus", 0, 1, "couture", "Couture sur mesure, broderie et retouches.", [
    ["Robe sur mesure", "dinki riga tailleur", 5000, 11, "robe", "Prix de la couture, tissu non compris. Prêt en 4 jours."],
    ["Retouche simple", "gyara dinki ourlet", 500, 11, "ciseaux", "Ourlet, fermeture ou ajustement, le jour même."],
    ["Broderie sur col", "aikin hannu surfani", null, 11, "broderie", "Broderie à la main ou à la machine, modèle au choix."],
    ["Cours de couture, 1 mois", "koyon dinki formation", 15000, 11, "couture", "Trois séances par semaine, machine fournie."]]],
  ["Artisans du Damagaram", "artisans-du-damagaram", 7, 5, "Allée 5", "3", "À côté de l'atelier de cuir", 1, 1, "poterie", "Cuir, poterie et calebasses faits main.", [
    ["Sandales en cuir", "takalma fata chaussure", 4500, 3, "sandales", "Cuir tanné et cousu à la main, pointures 38 à 45."],
    ["Sac à main en cuir", "jaka jakar fata", 12000, 3, "sacamain", "Cuir teint, doublure en coton."],
    ["Canari en terre cuite", "tukunya tulu poterie jarre", 3000, 7, "poterie", "Garde l'eau fraîche. Environ 15 litres."],
    ["Calebasse décorée", "ƙwarya kwarya", 2500, 7, "calebasse", "Calebasse gravée à la main."]]],
  ["Téléphones Albarka", "telephones-albarka", 4, 4, "Allée 6", "15", "Sous le grand panneau bleu", 1, 1, "telephone", "Téléphones, chargeurs et radios. Garantie 1 mois.", [
    ["Téléphone Android 64 Go", "waya wayar hannu smartphone portable", 45000, 4, "telephone", "Écran 6,5 pouces, double SIM, neuf."],
    ["Téléphone à touches", "waya karama portable", 9500, 4, "touches", "Double SIM, batterie longue durée, lampe torche."],
    ["Chargeur rapide", "caja cable", 1500, 4, "chargeur", "Chargeur avec câble USB-C ou micro-USB."],
    ["Radio solaire", "rediyo radiyo", 7000, 4, "radio", "Se recharge au soleil ou sur secteur.", 0]]],
  ["Beauté Kyau", "beaute-kyau", 5, 1, "Allée 2", "18", "À droite de l'entrée", 0, 0, "creme", "Karité, savon noir, henné et parfums.", [
    ["Beurre de karité, 250 g", "man kade kadanya", 1500, 5, "creme", "Karité pur, sans parfum."],
    ["Savon noir", "sabulun salo sabulu", 500, 5, "savon", "Savon traditionnel pour le corps et le visage."],
    ["Henné en poudre", "lalle", 750, 5, "henne", "Poudre fine pour les mains et les pieds."],
    ["Parfum, 50 ml", "turare", 2000, 5, "parfum", "Parfum doux, plusieurs senteurs."]]],
  ["Maison Arziki", "maison-arziki", 6, 1, "Allée 7", "9", "En face de la mosquée", 1, 0, "marmite", "Tout pour la cuisine et la maison.", [
    ["Marmite en aluminium, 10 L", "tukunya casserole", 7500, 6, "marmite", "Marmite épaisse avec couvercle."],
    ["Natte tressée", "tabarma", 3500, 6, "natte", "Natte colorée, 2 mètres sur 1,20 mètre."],
    ["Seau de 15 litres", "bokiti", 1500, 6, "seau", "Seau solide avec anse en métal."],
    ["Théière émaillée", "butar shayi", 4000, 6, "theiere", "Pour le thé, contenance 1 litre."]]],
  ["Quincaillerie Aminci", "quincaillerie-aminci", 8, 6, "Allée 8", "30", "Au bout de l'allée", 0, 0, "marteau", "Outils, cadenas et pièces pour moto.", [
    ["Marteau, manche en bois", "guduma hamma", 3000, 8, "marteau", "Tête en acier, 500 g."],
    ["Cadenas avec 3 clés", "kwado makulli", 1500, 8, "cadenas", "Cadenas en laiton, 50 mm."],
    ["Pneu de moto", "taya babur", 12000, 9, "pneu", "Pneu 2.75-17, chambre à air non comprise."],
    ["Huile moteur, 1 litre", "man inji baƙin mai", 3500, 9, "huilemoteur", "Huile pour moteur 4 temps."]]],
  ["Élevage Makiyaya", "elevage-makiyaya", 10, 7, "Enclos 2", "1", "À l'ombre du hangar", 0, 0, "chevre", "Chèvres, moutons, volailles et fourrage.", [
    ["Chèvre rousse", "akuya", 35000, 10, "chevre", "Chèvre rousse en bonne santé, 1 an."],
    ["Mouton", "rago tunkiya bélier", null, 10, "mouton", "Moutons de plusieurs tailles, à voir sur place."],
    ["Poule locale", "kaza poulet", 3500, 10, "poule", "Poule élevée en plein air."],
    ["Botte de foin", "ciyawa harawa fourrage", 1000, 10, "foin", "Fourrage sec pour chèvres et moutons."]]],
];

const uid = (t, n) => `00000000-0000-4000-${t}-${String(n).padStart(12, "0")}`;
const boutiques = [], produits = [], base = Date.UTC(2026, 11, 1, 9);
B.forEach(([nom, slug, categorie_id, zone_id, allee, numero, repere, v, ved, photo, description, ps], i) => {
  const telephone = "+227000000" + String(i + 1).padStart(2, "0"); // numéros volontairement impossibles
  const id = uid("8000", i + 1);
  boutiques.push({ id, slug, nom, description, photo: `/exemples/${photo}.svg`, categorie_id, zone_id, allee, numero, repere, telephone, whatsapp: telephone,
    jours: [1, 2, 3, 4, 5, 6, 7], ouvre: "08:00", ferme: "18:00", statut: "validee", verifiee: !!v, vedette: !!ved, exemple: true });
  ps.forEach(([n, mots_cles, prix, cat, dessin, desc, dispo = 1], j) => produits.push({
    id: uid("9000", i * 4 + j + 1), boutique_id: id, categorie_id: cat, nom: n, description: desc, mots_cles, prix, disponible: !!dispo, exemple: true,
    photo: `/exemples/${dessin}.svg`, cree_le: new Date(base + (j * 10 + ((i * 7) % 10)) * 3600e3).toISOString() }));
});

const racine = new URL("../", import.meta.url);
writeFileSync(new URL("donnees/exemples.json", racine), JSON.stringify({ boutiques, produits }, null, 1) + "\n");

const q = (v) => v === null ? "null" : Array.isArray(v) ? `'{${v}}'` : typeof v === "string" ? `'${v.replace(/'/g, "''")}'` : String(v);
const ins = (t, rows) => { const c = Object.keys(rows[0]); return `insert into public.${t} (${c.join(", ")}) values\n${rows.map((l) => "  (" + c.map((k) => q(l[k])).join(", ") + ")").join(",\n")};\n`; };
writeFileSync(new URL("supabase/2-exemples.sql", racine), `-- 10 boutiques et 40 produits fictifs, marqués « exemple ». Facultatif.
-- Fichier produit par scripts/exemples.mjs. Pour tout effacer ensuite :
--   delete from public.boutiques where exemple;
-- (ou le bouton « Supprimer les exemples » de l'espace administrateur)

${ins("boutiques", boutiques)}
${ins("produits", produits.map(({ photo, ...x }) => (void photo, x)))}
${ins("photos", produits.map((x) => ({ produit_id: x.id, chemin: x.photo })))}`);
console.log(boutiques.length, "boutiques,", produits.length, "produits");
