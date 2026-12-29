// Hors connexion : les dernières pages vues restent lisibles.
const V = "v1";
const PAGES = `pages-${V}`, FICHIERS = `fichiers-${V}`, IMAGES = `images-${V}`;
const LIMITES = { [PAGES]: 40, [FICHIERS]: 150, [IMAGES]: 200 };
const PRIVE = /^\/(commercant|admin|api|langue)(\/|$)/; // jamais gardé : téléphone partagé, données personnelles

async function garder(cache, requete, reponse) {
  const c = await caches.open(cache);
  await c.delete(requete); // remet l'élément en fin de liste
  await c.put(requete, reponse);
  const cles = await c.keys();
  for (const k of cles.slice(0, Math.max(0, cles.length - LIMITES[cache]))) await c.delete(k);
}

// Pages toujours disponibles, avec les scripts et styles qu'elles demandent.
async function precharger() {
  await Promise.all(["/hors-ligne", "/favoris"].map(async (u) => {
    const r = await fetch(u);
    if (!r.ok) throw new Error(u);
    const html = await r.clone().text();
    await garder(PAGES, new URL(u, location.origin).href, r);
    await Promise.all([...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g))].map(async (f) => {
      if (!(await caches.match(f))) { const x = await fetch(f); if (x.ok) await garder(FICHIERS, f, x); }
    }));
  }));
}

self.addEventListener("install", (e) => e.waitUntil(precharger().then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((n) => !(n in LIMITES)).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});

// La toute première page s'ouvre avant ce fichier : elle nous envoie la liste de ce qu'elle a chargé.
self.addEventListener("message", (e) => {
  if (e.data?.type !== "garder") return;
  e.waitUntil(Promise.all([precharger().catch(() => {}), ...e.data.urls.map(async (u) => {
    const url = new URL(u, location.origin);
    if (url.origin === location.origin && PRIVE.test(url.pathname)) return;
    const cache = url.pathname.startsWith("/_next/static/") ? FICHIERS : /\.\w+$/.test(url.pathname) ? IMAGES : PAGES;
    if (cache !== PAGES && await caches.match(u)) return;
    try { const r = await fetch(u); if (r.ok) await garder(cache, u, r); } catch { /* prochaine fois */ }
  })]));
});

async function dAbordCache(cache, requete) {
  const deja = await caches.match(requete);
  if (deja) return deja;
  const r = await fetch(requete);
  if (r.ok || r.type === "opaque") garder(cache, requete, r.clone()).catch(() => {});
  return r;
}

async function page(requete, e) {
  const reseau = fetch(requete).then((r) => {
    if (r.ok && !r.redirected) e.waitUntil(garder(PAGES, requete.url, r.clone()).catch(() => {}));
    return r;
  });
  const copie = await (await caches.open(PAGES)).match(requete.url);
  try {
    // Réseau trop lent : après 5 s, on montre la copie si elle existe.
    if (copie) return await Promise.race([reseau, new Promise((ok) => setTimeout(() => ok(copie), 5000))]);
    return await reseau;
  } catch {
    return copie ?? (await caches.match("/hors-ligne")) ?? Response.error();
  }
}

self.addEventListener("fetch", (e) => {
  const { request: q } = e, url = new URL(q.url);
  if (q.method !== "GET") return;
  const ici = url.origin === location.origin;
  if (q.mode === "navigate") {
    if (ici && url.pathname === "/langue") {
      // Changement de langue : les copies dans l'ancienne langue ne servent plus.
      e.respondWith(fetch(q).then(async (r) => { await caches.delete(PAGES); e.waitUntil(precharger().catch(() => {})); return r; })
        .catch(async () => (await caches.match("/hors-ligne")) ?? Response.error()));
    } else if (ici && PRIVE.test(url.pathname)) {
      e.respondWith(fetch(q).catch(async () => (await caches.match("/hors-ligne")) ?? Response.error()));
    } else if (ici) e.respondWith(page(q, e));
  } else if (ici && url.pathname.startsWith("/_next/static/")) e.respondWith(dAbordCache(FICHIERS, q));
  else if (q.destination === "image" && (url.protocol === "https:" || ici)) e.respondWith(dAbordCache(IMAGES, q));
});
