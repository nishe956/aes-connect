import Link from "next/link";
import { notFound } from "next/navigation";
import { exigerAdmin } from "@/lib/admin";
import FormulaireEvenement from "../FormulaireEvenement";

export default async function ModifierEvenement({ params }) {
  const { id } = await params;
  const { supabase } = await exigerAdmin();

  const { data: evenement } = await supabase
    .from("events")
    .select(
      "id, titre, slug, date_evenement, lieu, resume, points_cles, contexte_avant, contexte_evenement, contexte_impact, lien_media, categorie, importance, statut, supprime_le, event_countries(pays), event_sources(source_id, sources(id, titre, editeur, type, url))"
    )
    .eq("id", id)
    .maybeSingle();

  if (!evenement || evenement.supprime_le) notFound();

  const { data: sourcesDisponibles } = await supabase
    .from("sources")
    .select("id, titre, editeur, type")
    .order("cree_le", { ascending: false });

  const sourcesLiees = (evenement.event_sources ?? [])
    .map((lien) => lien.sources)
    .filter(Boolean);

  return (
    <div className="space-y-5 pb-6 pt-4">
      <Link href="/admin" className="text-sm font-semibold text-primary">
        ← Retour à l’administration
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight text-primary">
        Modifier l’événement
      </h1>
      <p className="text-xs text-on-surface-variant">
        Adresse : /chronologie/{evenement.slug} (elle ne change pas quand tu
        modifies le titre).
      </p>
      <FormulaireEvenement
        evenement={{
          ...evenement,
          pays: (evenement.event_countries ?? []).map((c) => c.pays),
        }}
        sourcesLiees={sourcesLiees}
        sourcesDisponibles={sourcesDisponibles ?? []}
      />
    </div>
  );
}
