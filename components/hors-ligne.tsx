"use client";
import { useEffect, useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";

const abonner = (f: () => void) => {
  addEventListener("online", f); addEventListener("offline", f);
  return () => { removeEventListener("online", f); removeEventListener("offline", f); };
};

/** Installe le fonctionnement hors connexion, compte la visite et prévient quand le réseau manque. */
export function HorsLigne({ message }: { message: string }) {
  const enLigne = useSyncExternalStore(abonner, () => navigator.onLine, () => true);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").then(() => navigator.serviceWorker.ready).then((r) => {
      if (!navigator.onLine || sessionStorage.getItem("garde")) return;
      sessionStorage.setItem("garde", "1");
      const urls = performance.getEntriesByType("resource").map((x) => x.name)
        .filter((u) => u.startsWith(location.origin + "/_next/static/") || u.startsWith(location.origin + "/exemples/"));
      r.active?.postMessage({ type: "garder", urls: [location.href, ...urls] });
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem("visite")) return;
    sessionStorage.setItem("visite", "1");
    navigator.sendBeacon("/api/evenement", JSON.stringify({ type: "visite" }));
  }, []);

  if (enLigne) return null;
  return (
    <p role="status" className="sans-impression flex items-center justify-center gap-2 bg-ocre-clair px-4 py-2 text-center text-sm font-bold">
      <WifiOff size={20} aria-hidden className="shrink-0" />{message}
    </p>
  );
}
