import Link from "next/link";
import { exigerAdmin } from "@/lib/admin";
import BoutonSupprimer from "@/components/BoutonSupprimer";
import { deconnexion } from "./actions";
import { restaurerEvenement, supprimerEvenement } from "./evenements/actions";

function formaterDate(date) {
  const [annee, mois, jour] = date.split("-");
  return `${jour}/${mois}/${annee}`;
}

const MESSAGES = {
  cree: "Événement enregistré.",
  modifie: "Modifications enregistrées.",
  supprime: "Événement déplacé dans la corbeille.",
  restaure: "Événement restauré.",
};

export default async function Admin({ searchParams }) {
  const params = await searchParams;
  const { supabase } = await exigerAdmin();

  const { data: evenements, error } = await supabase
    .from("events")
    .select("id, titre, date_evenement, statut")
    .is("supprime_le", null)
    .order("date_evenement", { ascending: false });

  const { data: corbeille } = await supabase
    .from("events")
    .select("id, titre, date_evenement")
    .not("supprime_le", "is", null)
    .order("date_evenement", { ascending: false });

  const { count: nombreNouvelles } = await supabase
    .from("suggestions")
    .select("id", { count: "exact", head: true })
    .eq("statut", "nouvelle");
  const nbNouvelles = nombreNouvelles ?? 0;

  const cleMessage = Object.keys(MESSAGES).find((cle) => params?.[cle]);

  return (
    <div className="space-y-5 pb-6 pt-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-primary">
          Administration
        </h1>
        <form action={deconnexion}>
          <button
            type="submit"
            className="rounded-lg bg-surface-container-high px-3 py-2 text-sm font-semibold"
          >
            Se déconnecter
          </button>
        </form>
      </div>

      {cleMessage ? (
        <p
          role="status"
          className="rounded-xl bg-primary-fixed p-3 text-sm font-medium text-primary"
        >
          {MESSAGES[cleMessage]}
        </p>
      ) : null}
      {params?.erreur ? (
        <p
          role="alert"
          className="rounded-xl bg-error-container p-3 text-sm font-medium text-error"
        >
          L’opération a échoué. Réessaie, ou recharge la page.
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/evenements/nouveau"
          className="inline-flex rounded-xl bg-primary px-6 py-3 font-semibold text-on-primary"
        >
          Nouvel événement
        </Link>
        <Link
          href="/admin/suggestions"
          className="inline-flex items-center gap-2 rounded-xl bg-surface-container-high px-6 py-3 font-semibold"
        >
          Suggestions reçues
          {nbNouvelles > 0 ? (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-on-primary">
              {nbNouvelles}
            </span>
          ) : null}
        </Link>
      </div>

      <section aria-labelledby="liste" className="space-y-3">
        <h2 id="liste" className="text-lg font-semibold">
          Événements ({evenements?.length ?? 0})
        </h2>

        {error ? (
          <p role="alert" className="text-sm font-medium text-error">
            Impossible de charger la liste : {error.message}
          </p>
        ) : null}

        {evenements?.length === 0 ? (
          <p className="text-on-surface-variant">
            Aucun événement pour l’instant.
          </p>
        ) : null}

        <ul className="space-y-2">
          {evenements?.map((e) => (
            <li
              key={e.id}
              className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{e.titre}</p>
                  <p className="text-sm text-on-surface-variant">
                    {formaterDate(e.date_evenement)}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${
                    e.statut === "publie"
                      ? "bg-primary-fixed text-primary"
                      : "bg-secondary-container text-on-secondary-container"
                  }`}
                >
                  {e.statut === "publie" ? "Publié" : "Brouillon"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/evenements/${e.id}`}
                  className="rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-on-primary"
                >
                  Modifier
                </Link>
                <form action={supprimerEvenement}>
                  <input type="hidden" name="id" value={e.id} />
                  <BoutonSupprimer titre={e.titre} />
                </form>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {corbeille?.length > 0 ? (
        <details className="rounded-xl bg-surface-container-low p-3">
          <summary className="cursor-pointer text-sm font-semibold">
            Corbeille ({corbeille.length})
          </summary>
          <ul className="mt-3 space-y-2">
            {corbeille.map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-medium">{e.titre}</p>
                  <p className="text-xs text-on-surface-variant">
                    {formaterDate(e.date_evenement)}
                  </p>
                </div>
                <form action={restaurerEvenement}>
                  <input type="hidden" name="id" value={e.id} />
                  <button
                    type="submit"
                    className="rounded-lg bg-surface-container-high px-3 py-1.5 text-sm font-semibold"
                  >
                    Restaurer
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  );
}
