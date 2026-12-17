import Link from "next/link";
import { CATEGORIES, nomsDesPays } from "@/lib/categories";
import { dateCourte } from "@/lib/format";

export default function CarteEvenement({ evenement }) {
  const categorie = CATEGORIES[evenement.categorie];
  const codesPays = (evenement.event_countries ?? []).map((c) => c.pays);
  const nbSources = evenement.event_sources?.[0]?.count ?? 0;
  const details = [evenement.lieu, nomsDesPays(codesPays)]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={`/chronologie/${evenement.slug}`}
      className="block rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-primary">
          {dateCourte(evenement.date_evenement)}
        </p>
        {categorie ? (
          <span
            className={`rounded-md px-2 py-0.5 text-xs font-semibold ${categorie.classes}`}
          >
            {categorie.label}
          </span>
        ) : null}
      </div>
      <h2 className="mt-1 font-semibold leading-snug">{evenement.titre}</h2>
      {details ? (
        <p className="mt-1 text-sm text-on-surface-variant">{details}</p>
      ) : null}
      <div className="mt-3 flex items-center justify-between text-xs text-on-surface-variant">
        <span>
          {nbSources} source{nbSources > 1 ? "s" : ""}
        </span>
        <span className="font-semibold text-primary">Détails →</span>
      </div>
    </Link>
  );
}
