import Link from "next/link";

export const metadata = { title: "Page introuvable" };

export default function PageIntrouvable() {
  return (
    <section className="space-y-4 pb-6 pt-10 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
        Erreur 404
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-primary">
        Cette page est introuvable
      </h1>
      <p className="text-on-surface-variant">
        L’adresse est peut-être incorrecte, ou l’événement n’est plus publié.
      </p>
      <Link
        href="/chronologie"
        className="inline-flex rounded-xl bg-primary px-6 py-3 font-semibold text-on-primary"
      >
        Voir la chronologie
      </Link>
    </section>
  );
}
