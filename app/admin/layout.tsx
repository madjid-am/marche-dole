import type { Metadata } from "next";
import { Entete } from "@/components/entete";
import { langue } from "@/lib/langue";
import { exigerAdmin } from "@/lib/supabase";
import { textesPrives } from "@/lib/textes-prives";

export const metadata: Metadata = { title: "Administration", robots: { index: false } };

export default async function Admin({ children }: { children: React.ReactNode }) {
  await exigerAdmin(); // les pages et les actions le vérifient aussi, et la base en dernier ressort
  const t = textesPrives[(await langue()).l];
  return (<><Entete retour="/commercant" />
    <nav className="overflow-x-auto border-b-2 border-sable bg-white"><ul className="mx-auto flex max-w-5xl px-2">
      {[["/admin", t.tableau], ["/admin/boutiques", t.boutiques], ["/admin/signalements", t.signalements], ["/admin/categories", t.categories], ["/admin/zones", t.zones]].map(([h, n]) =>
        <li key={h}><a href={h} className="grid min-h-12 place-items-center px-3 font-bold text-indigo">{n}</a></li>)}</ul></nav>
    <main className="mx-auto max-w-3xl px-4 pt-5">{children}</main></>);
}
