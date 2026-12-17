"use client";

import { useState, useTransition } from "react";
import { envoyerSuggestion } from "./actions";

const champ =
  "w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-base";

export default function FormulaireSuggestion({ evenements, evenementId }) {
  const [erreur, setErreur] = useState(null);
  const [enCours, demarrer] = useTransition();

  function envoyer(e) {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    setErreur(null);
    demarrer(async () => {
      const resultat = await envoyerSuggestion(donnees);
      if (resultat?.erreur) setErreur(resultat.erreur);
    });
  }

  return (
    <form onSubmit={envoyer} className="space-y-4">
      {erreur ? (
        <p
          role="alert"
          className="rounded-xl bg-error-container p-3 text-sm font-medium text-error"
        >
          {erreur}
        </p>
      ) : null}

      <label className="block space-y-1">
        <span className="text-sm font-medium">Événement concerné (facultatif)</span>
        <select
          name="evenement_id"
          defaultValue={evenementId ?? ""}
          className={champ}
        >
          <option value="">Aucun, je propose un nouvel événement</option>
          {evenements.map((e) => (
            <option key={e.id} value={e.id}>
              {e.titre}
            </option>
          ))}
        </select>
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium">
          Ce qui est inexact, manquant ou à ajouter *
        </span>
        <textarea
          name="message"
          required
          rows={5}
          minLength={10}
          maxLength={2000}
          className={champ}
        />
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium">Lien vers une source (facultatif)</span>
        <input name="lien_source" type="url" placeholder="https://" className={champ} />
      </label>

      <label className="block space-y-1">
        <span className="text-sm font-medium">Ton e-mail (facultatif)</span>
        <input name="email" type="email" autoComplete="email" className={champ} />
        <span className="block text-xs text-on-surface-variant">
          Uniquement pour te répondre, jamais affiché sur le site.
        </span>
      </label>

      {/* Piège à robots : champ invisible, à laisser vide */}
      <div aria-hidden="true" className="absolute left-[-9999px]">
        <label>
          Ne pas remplir
          <input name="site_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button
        type="submit"
        disabled={enCours}
        className="w-full rounded-xl bg-primary px-6 py-3 font-semibold text-on-primary disabled:opacity-60"
      >
        {enCours ? "Envoi…" : "Envoyer"}
      </button>
      <p className="text-center text-xs text-on-surface-variant">
        Nous vérifions chaque suggestion avant toute modification.
      </p>
    </form>
  );
}
