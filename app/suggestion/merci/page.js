import Link from "next/link";
import { CircleCheck } from "lucide-react";

export const metadata = {
  title: "Suggestion envoyée",
  robots: { index: false },
};

export default function Merci() {
  return (
    <section className="space-y-4 pb-6 pt-10 text-center">
      <CircleCheck
        size={48}
        className="mx-auto text-primary"
        aria-hidden="true"
      />
      <h1 className="text-2xl font-semibold tracking-tight text-primary">
        Merci, ta suggestion a bien été envoyée.
      </h1>
      <p className="text-on-surface-variant">
        Nous la vérifions avant toute modification du site.
      </p>
      <div className="flex flex-col gap-2">
        <Link
          href="/chronologie"
          className="rounded-xl bg-primary px-6 py-3 font-semibold text-on-primary"
        >
          Retourner à la chronologie
        </Link>
        <Link
          href="/methodologie"
          className="px-6 py-2 font-semibold text-primary underline"
        >
          Lire notre méthode de vérification
        </Link>
      </div>
    </section>
  );
}
