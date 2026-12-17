import Link from "next/link";
import { Search } from "lucide-react";
import { supabase } from "@/lib/supabase";
import CarteEvenement from "@/components/CarteEvenement";
import { CATEGORIES, nomsDesPays } from "@/lib/categories";

// Toujours lire la base au moment de la visite
export const dynamic = "force-dynamic";

export const metadata = { title: "Recherche" };

const EXEMPLES = ["CEDEAO", "Liptako", "Niamey"];

// Ignore les majuscules et les accents : « Sécurité » = « securite »
function normaliser(texte) {
  return String(texte ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export default async function Recherche({ searchParams }) {
  const params = await searchParams;
  const q = String(params?.q ?? "").trim().slice(0, 100);
  const mots = normaliser(q).split(/\s+/).filter(Boolean);

  let resultats = [];
  let erreur = null;

  if (mots.length > 0) {
    const { data, error } = await supabase
      .from("events")
      .select(
        "id, titre, slug, date_evenement, lieu, resume, points_cles, contexte_avant, contexte_evenement, contexte_impact, categorie, event_countries(pays), event_sources(count)"
      );
    erreur = error;

    resultats = (data ?? [])
      .map((e) => {
        const codes = (e.event_countries ?? []).map((c) => c.pays);
        const titre = normaliser(e.titre);
        const reste = normaliser(
          [
            e.resume,
            e.lieu,
            ...(e.points_cles ?? []),
            e.contexte_avant,
            e.contexte_evenement,
            e.contexte_impact,
            nomsDesPays(codes),
            CATEGORIES[e.categorie]?.label,
          ].join(" ")
        );
        const tout = `${titre} ${reste}`;
        // Tous les mots tapés doivent être présents quelque part
        if (!mots.every((mot) => tout.includes(mot))) return null;
        const dansTitre = mots.filter((mot) => titre.includes(mot)).length;
        return { e, dansTitre };
      })
      .filter(Boolean)
      // D’abord les événements dont le titre contient les mots, puis les plus récents
      .sort(
        (a, b) =>
          b.dansTitre - a.dansTitre ||
          b.e.date_evenement.localeCompare(a.e.date_evenement)
      )
      .map((x) => x.e);
  }

  return (
    <div className="space-y-5 pb-6 pt-4">
      <h1 className="text-2xl font-semibold tracking-tight text-primary">
        Recherche
      </h1>

      <form action="/recherche" method="get" role="search" className="flex gap-2">
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Un mot, un lieu, un événement…"
          aria-label="Rechercher"
          className="min-w-0 flex-1 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-base"
        />
        <button
          type="submit"
          aria-label="Lancer la recherche"
          className="flex shrink-0 items-center justify-center rounded-xl bg-primary px-4 text-on-primary"
        >
          <Search size={22} aria-hidden="true" />
        </button>
      </form>

      {mots.length === 0 ? (
        <section aria-labelledby="exemples" className="space-y-2">
          <h2
            id="exemples"
            className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant"
          >
            Essaie par exemple
          </h2>
          <div className="flex flex-wrap gap-2">
            {EXEMPLES.map((exemple) => (
              <Link
                key={exemple}
                href={`/recherche?q=${encodeURIComponent(exemple)}`}
                className="rounded-full bg-surface-container px-4 py-2 text-sm font-medium"
              >
                {exemple}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {erreur ? (
        <p role="alert" className="text-sm font-medium text-error">
          La recherche est indisponible pour le moment. Réessaie dans quelques
          instants.
        </p>
      ) : null}

      {mots.length > 0 && !erreur ? (
        <p className="text-sm text-on-surface-variant" aria-live="polite">
          {resultats.length} résultat{resultats.length > 1 ? "s" : ""} pour «{" "}
          {q} »
        </p>
      ) : null}

      {resultats.length > 0 ? (
        <div className="space-y-3">
          {resultats.map((e) => (
            <CarteEvenement key={e.id} evenement={e} />
          ))}
        </div>
      ) : null}

      {mots.length > 0 && !erreur && resultats.length === 0 ? (
        <section className="space-y-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-5 text-center">
          <h2 className="text-lg font-semibold text-primary">
            Aucun résultat pour cette recherche
          </h2>
          <p className="text-on-surface-variant">
            Vérifie l’orthographe ou essaie un mot plus court. Un événement te
            manque ? Tu peux le suggérer.
          </p>
          <div className="flex flex-col gap-2">
            <Link
              href="/suggestion"
              className="rounded-xl bg-primary px-6 py-3 font-semibold text-on-primary"
            >
              Suggérer un événement
            </Link>
            <Link
              href="/chronologie"
              className="px-6 py-2 font-semibold text-primary underline"
            >
              Voir toute la chronologie
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
