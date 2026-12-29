import { Envoyer } from "@/components/formulaires";
import { masquerProduit, traiterSignalement } from "@/lib/actions-admin";
import { langue } from "@/lib/langue";
import { exigerAdmin } from "@/lib/supabase";
import { textesPrives } from "@/lib/textes-prives";

type Ligne = { id: number; motif: "arnaque"; detail: string; cree_le: string; produits: { id: string; nom: string; boutique_id: string; masque: boolean } | null; boutiques: { id: string; nom: string } | null };

export default async function Signalements() {
  const [{ sb }, { l, t: v }] = await Promise.all([exigerAdmin(), langue()]);
  const t = textesPrives[l];
  const { data, error } = await sb.from("signalements").select("id, motif, detail, cree_le, produits(id, nom, boutique_id, masque), boutiques(id, nom)").eq("statut", "nouveau").order("cree_le").limit(200).returns<Ligne[]>();
  if (error) throw new Error(error.message);
  return (<>
    <h1 className="mb-4 text-2xl font-bold">{t.signalements}</h1>
    {!data.length && <p className="text-ombre">{t.aucunSignalement}</p>}
    <ul className="grid gap-3">{data.map((s) => { const p = s.produits; return (
      <li key={s.id} className="grid gap-3 rounded-2xl border-2 border-sable bg-white p-4">
        <div><p className="text-lg font-bold text-terre">{v.motifs[s.motif]}</p><p>{p ? t.produitS : t.boutiqueS} : <a href={`/admin/boutiques/${p?.boutique_id ?? s.boutiques?.id}`} className="font-bold text-indigo underline underline-offset-4">{p?.nom ?? s.boutiques?.nom}</a></p>
          {s.detail && <p className="wrap-break-word">« {s.detail} »</p>}<p className="text-sm text-ombre">{new Date(s.cree_le).toLocaleDateString("fr-FR", { timeZone: "Africa/Niamey" })}</p></div>
        <div className="grid grid-cols-2 gap-3">
          {p && <form action={masquerProduit} className="grid"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="masque" value={p.masque ? "0" : "1"} /><Envoyer attente="…" className="bg-terre-clair text-terre-nuit">{p.masque ? t.afficher : t.masquer}</Envoyer></form>}
          <form action={traiterSignalement} className="grid"><input type="hidden" name="id" value={s.id} /><Envoyer attente="…" className="bg-feuille text-white">{t.traite}</Envoyer></form></div>
      </li>); })}</ul></>);
}
