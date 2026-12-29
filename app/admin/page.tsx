import { Envoyer } from "@/components/formulaires";
import { supprimerExemples } from "@/lib/actions-admin";
import { langue } from "@/lib/langue";
import { exigerAdmin } from "@/lib/supabase";
import { textesPrives } from "@/lib/textes-prives";

type Bord = Record<"boutiques" | "en_attente" | "produits" | "signalements" | "exemples" | "visites" | "contacts", number> & { jours: { jour: string; visites: number; contacts: number }[] };

export default async function TableauDeBord() {
  const [{ sb }, { l }] = await Promise.all([exigerAdmin(), langue()]);
  const t = textesPrives[l];
  const { data, error } = await sb.rpc("tableau_de_bord");
  if (error) throw new Error(error.message);
  const d = data as Bord;
  const carte = (n: number, nom: string, href?: string, urgent = false) => {
    const c = <><b className="block text-4xl leading-none">{n}</b>{nom}</>, k = `block rounded-2xl p-4 ${urgent && n ? "bg-terre text-white" : "border-2 border-sable bg-white"}`;
    return href ? <a href={href} className={k}>{c}</a> : <div className={k}>{c}</div>;
  };
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-bold">{t.admin}</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {carte(d.en_attente, t.enAttente, "/admin/boutiques?statut=en_attente", true)}{carte(d.signalements, t.signalements, "/admin/signalements", true)}
        {carte(d.boutiques, t.etats.validee, "/admin/boutiques?statut=validee")}{carte(d.produits, t.produits)}
        {carte(d.visites, `${t.visites} · ${t.trenteJours}`)}{carte(d.contacts, `${t.contacts} · ${t.trenteJours}`)}
      </div>
      <section className="rounded-2xl border-2 border-sable bg-white p-4"><h2 className="mb-2 font-bold">{t.quatorze}</h2>
        <table className="w-full tabular-nums"><thead className="text-left text-ombre"><tr><th className="font-normal">{t.jour}</th><th className="text-right font-normal">{t.visites}</th><th className="text-right font-normal">{t.contacts}</th></tr></thead>
          <tbody>{[...d.jours].reverse().map((j) => <tr key={j.jour} className="border-t border-sable"><td className="py-1.5">{j.jour.split("-").reverse().slice(0, 2).join("/")}</td><td className="text-right font-bold">{j.visites}</td><td className="text-right font-bold">{j.contacts}</td></tr>)}</tbody></table></section>
      {d.exemples > 0 && <details className="rounded-2xl bg-ocre-clair p-4"><summary className="min-h-10 content-center font-bold">{t.supprimerExemples(d.exemples)}</summary>
        <form action={supprimerExemples} className="mt-3 grid gap-2"><p>{t.confirmer}</p><Envoyer attente={t.patience}>{t.oui}</Envoyer></form></details>}
    </div>
  );
}
