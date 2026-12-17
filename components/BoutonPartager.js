"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export default function BoutonPartager({ slug, titre }) {
  const [copie, setCopie] = useState(false);

  async function partager() {
    const url = `${window.location.origin}/chronologie/${slug}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: titre, url });
        return;
      } catch (erreur) {
        // La personne a fermé la fenêtre de partage : on ne fait rien de plus.
        if (erreur?.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopie(true);
      setTimeout(() => setCopie(false), 2500);
    } catch {
      window.prompt("Copie ce lien :", url);
    }
  }

  return (
    <button
      type="button"
      onClick={partager}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-on-primary"
    >
      {copie ? (
        <Check size={18} aria-hidden="true" />
      ) : (
        <Share2 size={18} aria-hidden="true" />
      )}
      {copie ? "Lien copié" : "Partager l’événement"}
    </button>
  );
}
