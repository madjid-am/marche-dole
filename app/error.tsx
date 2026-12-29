"use client";
import { CloudAlert } from "lucide-react";
import { Message } from "@/components/message";
import { textes } from "@/lib/textes";

export default function Erreur() {
  const t = textes[typeof document !== "undefined" && document.documentElement.lang === "ha" ? "ha" : "fr"];
  return (<Message icone={<CloudAlert size={64} aria-hidden />} titre={t.erreur} aide="">
    <button type="button" onClick={() => location.reload()} className="bouton bg-indigo text-white">{t.reessayer}</button>
    <a href="/" className="bouton border-2 border-sable bg-white text-indigo">{t.accueil}</a></Message>);
}
