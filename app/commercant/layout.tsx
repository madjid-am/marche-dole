import type { Metadata } from "next";
import { Entete } from "@/components/entete";

export const metadata: Metadata = { title: "Ma boutique", robots: { index: false } };

export default function Commercant({ children }: { children: React.ReactNode }) {
  return <><Entete retour="/" /><main className="mx-auto max-w-lg px-4 pt-5">{children}</main></>;
}
