import { supabase } from "@/lib/supabase";
import FormulaireSuggestion from "./FormulaireSuggestion";

export const dynamic = "force-dynamic";

export const metadata = { title: "Suggérer une correction ou un événement" };

export default async function Suggestion({ searchParams }) {
  const params = await searchParams;

  const { data } = await supabase
    .from("events")
    .select("id, titre, slug")
    .order("date_evenement", { ascending: false });
  const evenements = data ?? [];

  // Si on arrive depuis une fiche, l’événement est déjà choisi
  const evenementId =
    evenements.find((e) => e.slug === params?.evenement)?.id ?? null;

  return (
    <div className="space-y-5 pb-6 pt-4">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-primary">
          Suggérer une correction
        </h1>
        <p className="mt-1 text-on-surface-variant">
          Une erreur, une source manquante, un événement à ajouter ? Dis-le-nous.
        </p>
      </header>
      <FormulaireSuggestion evenements={evenements} evenementId={evenementId} />
    </div>
  );
}
