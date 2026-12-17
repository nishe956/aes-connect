import Link from "next/link";
import { exigerAdmin } from "@/lib/admin";
import { changerStatutSuggestion } from "./actions";

const STATUTS = {
  nouvelle: { label: "Nouvelle", classes: "bg-primary-fixed text-primary" },
  en_examen: {
    label: "En examen",
    classes: "bg-secondary-container text-on-secondary-container",
  },
  traitee: { label: "Traitée", classes: "bg-surface-container-high" },
  rejetee: { label: "Rejetée", classes: "bg-surface-container-high" },
};

const ACTIONS = [
  { statut: "en_examen", label: "En examen" },
  { statut: "traitee", label: "Traitée" },
  { statut: "rejetee", label: "Rejetée" },
];

function formaterDate(iso) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(iso));
}

export default async function Suggestions() {
  const { supabase } = await exigerAdmin();

  const { data: suggestions, error } = await supabase
    .from("suggestions")
    .select("id, message, lien_source, email, statut, cree_le, events(titre)")
    .order("cree_le", { ascending: false });

  return (
    <div className="space-y-5 pb-6 pt-4">
      <Link href="/admin" className="text-sm font-semibold text-primary">
        ← Retour à l’administration
      </Link>
      <h1 className="text-2xl font-semibold tracking-tight text-primary">
        Suggestions reçues
      </h1>

      {error ? (
        <p role="alert" className="text-sm font-medium text-error">
          Impossible de charger les suggestions : {error.message}
        </p>
      ) : null}

      {suggestions?.length === 0 ? (
        <p className="text-on-surface-variant">
          Aucune suggestion pour l’instant.
        </p>
      ) : null}

      <ul className="space-y-3">
        {suggestions?.map((s) => {
          const statut = STATUTS[s.statut] ?? STATUTS.nouvelle;
          return (
            <li
              key={s.id}
              className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs text-on-surface-variant">
                  {formaterDate(s.cree_le)}
                </p>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${statut.classes}`}
                >
                  {statut.label}
                </span>
              </div>

              <p className="text-sm font-medium">
                {s.events?.titre
                  ? `À propos de : ${s.events.titre}`
                  : "Proposition d’un nouvel événement"}
              </p>
              <p className="whitespace-pre-line">{s.message}</p>

              {s.lien_source ? (
                <a
                  href={s.lien_source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block break-all text-sm font-semibold text-primary underline"
                >
                  {s.lien_source}
                </a>
              ) : null}
              {s.email ? (
                <a
                  href={`mailto:${s.email}`}
                  className="block text-sm text-on-surface-variant underline"
                >
                  {s.email}
                </a>
              ) : null}

              <div className="flex flex-wrap gap-2">
                {ACTIONS.filter((a) => a.statut !== s.statut).map((a) => (
                  <form key={a.statut} action={changerStatutSuggestion}>
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="statut" value={a.statut} />
                    <button
                      type="submit"
                      className="rounded-lg bg-surface-container-high px-3 py-1.5 text-sm font-semibold"
                    >
                      Marquer « {a.label} »
                    </button>
                  </form>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
