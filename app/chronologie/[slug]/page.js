import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { supabase } from "@/lib/supabase";
import BoutonPartager from "@/components/BoutonPartager";
import { CATEGORIES, TYPES_SOURCE, nomsDesPays } from "@/lib/categories";
import { dateLongue } from "@/lib/format";

export const dynamic = "force-dynamic";

const ONGLETS = [
  { cle: "resume", label: "Résumé" },
  { cle: "contexte", label: "Contexte" },
  { cle: "sources", label: "Sources" },
];

const ORDRE_TYPES = { officiel: 0, presse: 1, academique: 2 };

// « cache » évite de lire deux fois la base pour une même page
const chargerEvenement = cache(async (slug) => {
  const { data } = await supabase
    .from("events")
    .select(
      "id, titre, slug, date_evenement, lieu, resume, points_cles, contexte_avant, contexte_evenement, contexte_impact, lien_media, categorie, event_countries(pays), event_sources(sources(id, titre, editeur, url, type, date_publication))"
    )
    .eq("slug", slug)
    .maybeSingle();
  return data;
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const evenement = await chargerEvenement(slug);
  if (!evenement) return { title: "Événement introuvable" };

  return {
    title: evenement.titre,
    description: evenement.resume,
    openGraph: {
      title: evenement.titre,
      description: evenement.resume,
      type: "article",
    },
  };
}

function Bloc({ titre, texte }) {
  if (!texte) return null;
  return (
    <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
      <h2 className="font-semibold text-primary">{titre}</h2>
      <p className="mt-2 whitespace-pre-line text-on-surface-variant">{texte}</p>
    </section>
  );
}

export default async function FicheEvenement({ params, searchParams }) {
  const { slug } = await params;
  const query = await searchParams;
  const evenement = await chargerEvenement(slug);
  if (!evenement) notFound();

  const onglet = ONGLETS.some((o) => o.cle === query?.onglet)
    ? query.onglet
    : "resume";

  const categorie = CATEGORIES[evenement.categorie];
  const codesPays = (evenement.event_countries ?? []).map((c) => c.pays);
  const sources = (evenement.event_sources ?? [])
    .map((lien) => lien.sources)
    .filter(Boolean)
    .sort((a, b) => ORDRE_TYPES[a.type] - ORDRE_TYPES[b.type]);

  const aDuContexte =
    evenement.contexte_avant ||
    evenement.contexte_evenement ||
    evenement.contexte_impact;

  return (
    <article className="space-y-5 pb-6 pt-4">
      <Link href="/chronologie" className="text-sm font-semibold text-primary">
        ← Chronologie
      </Link>

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {categorie ? (
            <span
              className={`rounded-md px-2 py-0.5 text-xs font-semibold ${categorie.classes}`}
            >
              {categorie.label}
            </span>
          ) : null}
          <p className="text-sm font-bold text-primary">
            {dateLongue(evenement.date_evenement)}
          </p>
        </div>
        <h1 className="text-2xl font-semibold leading-tight tracking-tight">
          {evenement.titre}
        </h1>
        <p className="text-sm text-on-surface-variant">
          {[evenement.lieu, nomsDesPays(codesPays)].filter(Boolean).join(" · ")}
        </p>
      </header>

      <nav
        aria-label="Sections de la fiche"
        className="grid grid-cols-3 gap-1 rounded-xl bg-surface-container p-1 text-center text-sm"
      >
        {ONGLETS.map((o) => (
          <Link
            key={o.cle}
            href={`/chronologie/${evenement.slug}?onglet=${o.cle}`}
            aria-current={onglet === o.cle ? "page" : undefined}
            className={`rounded-lg px-2 py-2 ${
              onglet === o.cle
                ? "bg-surface-container-lowest font-semibold text-primary"
                : "text-on-surface-variant"
            }`}
          >
            {o.label}
            {o.cle === "sources" ? ` (${sources.length})` : ""}
          </Link>
        ))}
      </nav>

      {onglet === "resume" ? (
        <div className="space-y-4">
          <p className="text-lg leading-relaxed">{evenement.resume}</p>

          {evenement.points_cles?.length > 0 ? (
            <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
              <h2 className="font-semibold text-primary">Points clés</h2>
              <ol className="mt-3 space-y-3">
                {evenement.points_cles.map((point, i) => (
                  <li key={i} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-sm font-semibold text-primary"
                    >
                      {i + 1}
                    </span>
                    <span className="text-on-surface-variant">{point}</span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {evenement.lien_media ? (
            <a
              href={evenement.lien_media}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline"
            >
              Voir le reportage
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      ) : null}

      {onglet === "contexte" ? (
        <div className="space-y-3">
          <Bloc titre="Avant" texte={evenement.contexte_avant} />
          <Bloc titre="Ce qui s’est passé" texte={evenement.contexte_evenement} />
          <Bloc titre="Ce que ça change" texte={evenement.contexte_impact} />
          {!aDuContexte ? (
            <p className="text-on-surface-variant">
              Le contexte de cet événement sera ajouté bientôt.
            </p>
          ) : null}
        </div>
      ) : null}

      {onglet === "sources" ? (
        <ul className="space-y-3">
          {sources.map((s) => (
            <li
              key={s.id}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-secondary-container px-2 py-0.5 text-xs font-semibold text-on-secondary-container">
                  {TYPES_SOURCE[s.type]}
                </span>
                {s.date_publication ? (
                  <span className="text-xs text-on-surface-variant">
                    {dateLongue(s.date_publication)}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 font-semibold leading-snug">{s.titre}</p>
              <p className="text-sm text-on-surface-variant">{s.editeur}</p>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary underline"
              >
                Ouvrir la source
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </li>
          ))}
          {sources.length === 0 ? (
            <li className="text-on-surface-variant">
              Aucune source affichée pour cet événement.
            </li>
          ) : null}
        </ul>
      ) : null}

      <BoutonPartager slug={evenement.slug} titre={evenement.titre} />

      <p className="text-center text-sm">
        <Link
          href={`/suggestion?evenement=${evenement.slug}`}
          className="font-semibold text-primary underline"
        >
          Signaler une erreur sur cet événement
        </Link>
      </p>
    </article>
  );
}
