"use client";
import { Printer } from "lucide-react";
export const Imprimer = ({ texte }: { texte: string }) => <button type="button" onClick={() => print()} className="bouton bg-indigo text-white"><Printer size={24} aria-hidden />{texte}</button>;
