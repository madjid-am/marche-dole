// Recherche tolérante pour le mode démonstration.
// En production, c'est rechercher_produits() dans Postgres qui s'en charge, avec les mêmes règles.
export const normaliser = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/ɓ/g, "b").replace(/ɗ/g, "d").replace(/ƙ/g, "k").replace(/ƴ/g, "y").replace(/œ/g, "oe")
    .replace(/ph/g, "f").replace(/qu/g, "k").replace(/ck/g, "k")
    .replace(/([a-z])\1+/g, "$1").replace(/[^a-z0-9]+/g, " ").trim();

const trigrammes = (m: string) => {
  const s = `  ${m} `;
  return new Set(Array.from({ length: s.length - 2 }, (_, i) => s.slice(i, i + 3)));
};

function ressemblance(mot: string, texte: string) {
  const a = trigrammes(mot);
  return Math.max(0, ...texte.split(" ").filter(Boolean).map((x) => {
    const b = trigrammes(x);
    return [...a].filter((g) => b.has(g)).length / a.size;
  }));
}

export function chercher<T>(liste: T[], q: string, principal: (x: T) => string, secondaire: (x: T) => string): T[] {
  const mots = normaliser(q).split(" ").filter(Boolean);
  if (!mots.length) return liste;
  const notes = liste.map((x) => {
    const p = normaliser(principal(x)), s = normaliser(secondaire(x));
    return { x, note: mots.reduce((t, m) => t + Math.max(ressemblance(m, p), 0.8 * ressemblance(m, s)), 0) / mots.length };
  });
  const seuil = Math.max(0.4, Math.max(...notes.map((n) => n.note)) * 0.6);
  return notes.filter((n) => n.note >= seuil).sort((a, b) => b.note - a.note).map((n) => n.x);
}
