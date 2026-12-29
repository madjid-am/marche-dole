"use client";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";

type Invite = Event & { prompt: () => Promise<void> };

/** Visible seulement quand le téléphone propose l'installation. */
export function Installer({ texte }: { texte: string }) {
  const [invite, setInvite] = useState<Invite | null>(null);
  useEffect(() => {
    const f = (e: Event) => { e.preventDefault(); setInvite(e as Invite); };
    addEventListener("beforeinstallprompt", f);
    return () => removeEventListener("beforeinstallprompt", f);
  }, []);
  if (!invite) return null;
  return <button type="button" onClick={() => { invite.prompt(); setInvite(null); }} className="bouton w-full bg-indigo text-white"><Download size={24} aria-hidden />{texte}</button>;
}
