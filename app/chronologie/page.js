import Link from "next/link";
import { supabase } from "@/lib/supabase";
import CarteEvenement from "@/components/CarteEvenement";
import { CATEGORIES, FILTRES_PAYS, NOMS_PAYS } from "@/lib/categories";
import { annee } from "@/lib/format";

// Toujours lire la base au moment de la visite (pas au moment de la mise en ligne)
export const dynamic = "force-dynamic";

export const metadata = { title: "Chronologie" };

function lien(pays, categorie) {
  const q = new URLSearchParams();
  if (pays) q.set("pays", pays);
  if (categorie) q.set("categorie", categorie);
  const texte = q.toString();
  return texte ? `/chronologie?${texte}` : "/chronologie";
}

function Puce({ href, actif, children }) {
  return (
    <Link
      href={href}
      aria-current={actif ? "true" : undefined}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${
        actif
          ? "bg-primary text-on-primary"
          : "bg-surface-container text-on-surface"
      }`}
    >
      {children}
    </Link>
  );
}

export default async function Chronologie({ searchParams }) {
  const params = await searchParams;
  const pays = FILTRES_PAYS.includes(params?.pays) ? params.pays : null;
  const categorie = CATEGORIES[params?.categorie] ? params.categorie : null;

  const { data, error } = await supabase
    .from("events")
    .select(
      "id, titre, slug, date_evenement, lieu, categorie, event_countries(pays), event_sources(count)"
    )
    .order("date_evenement", { ascending: false });

  const tous = data ?? [];
  const liste = tous.filter((e) => {
    const codes = (e.event_countries ?? []).map((c) => c.pays);
    const okPays = !pays || codes.includes(pays) || codes.includes("AES");
    const okCategorie = !categorie || e.categorie === categorie;
    return okPays && okCategorie;
  });

  const filtreActif = Boolean(pays || categorie);

  return (
    <div className="space-y-5 pb-6 pt-4">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-primary">
          Chronologie des faits
        </h1>
        <p className="mt-1 text-on-surface-variant">
          Chaque événement est daté et appuyé par des sources.
        </p>
      </header>

      <div className="space-y-3">
        <nav
          aria-label="Filtrer par pays"
          className="-mx-4 flex gap-2 overflow-x-auto px-4"
        >
          <Puce href={lien(null, categorie)} actif={!pays}>
            Tous les pays
          </Puce>
          {FILTRES_PAYS.map((code) => (
            <Puce key={code} href={lien(code, categorie)} actif={pays === code}>
              {NOMS_PAYS[code]}
            </Puce>
          ))}
        </nav>
        <nav
          aria-label="Filtrer par catégorie"
          className="-mx-4 flex gap-2 overflow-x-auto px-4"
        >
          <Puce href={lien(pays, null)} actif={!categorie}>
            Toutes les catégories
          </Puce>
          {Object.entries(CATEGORIES).map(([cle, c]) => (
            <Puce key={cle} href={lien(pays, cle)} actif={categorie === cle}>
              {c.label}
            </Puce>
          ))}
        </nav>
      </div>

      {error ? (
        <p role="alert" className="text-sm font-medium text-error">
          Impossible de charger la chronologie pour le moment. Réessaie dans
          quelques instants.
        </p>
      ) : null}

      {!error && tous.length === 0 ? (
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5">
          <p className="text-on-surface-variant">
            Les premiers événements arrivent bientôt.
          </p>
        </div>
      ) : null}

      {!error && tous.length > 0 ? (
        <p className="text-sm text-on-surface-variant" aria-live="polite">
          {liste.length} événement{liste.length > 1 ? "s" : ""}
          {filtreActif ? (
            <>
              {" · "}
              <Link href="/chronologie" className="font-semibold text-primary underline">
                Réinitialiser les filtres
              </Link>
            </>
          ) : null}
        </p>
      ) : null}

      {!error && tous.length > 0 && liste.length === 0 ? (
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5">
          <p className="text-on-surface-variant">
            Aucun événement ne correspond à ces filtres.
          </p>
        </div>
      ) : null}

      {liste.length > 0 ? (
        <ol className="relative ml-2 border-l-2 border-outline-variant">
          {liste.map((e, i) => {
            const nouvelleAnnee =
              i === 0 || annee(e.date_evenement) !== annee(liste[i - 1].date_evenement);
            return (
              <li key={e.id} className="relative pb-4 pl-6">
                {nouvelleAnnee ? (
                  <p className="mb-2 text-lg font-bold text-primary">
                    {annee(e.date_evenement)}
                  </p>
                ) : null}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[9px] h-4 w-4 rounded-full border-2 border-background bg-primary ${
                    nouvelleAnnee ? "top-[3.25rem]" : "top-5"
                  }`}
                />
                <CarteEvenement evenement={e} />
              </li>
            );
          })}
        </ol>
      ) : null}
    </div>
  );
}
