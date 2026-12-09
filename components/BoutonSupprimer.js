"use client";

export default function BoutonSupprimer({ titre }) {
  return (
    <button
      type="submit"
      onClick={(evenement) => {
        const ok = window.confirm(
          `Supprimer « ${titre} » ? Tu pourras le restaurer depuis la corbeille.`
        );
        if (!ok) evenement.preventDefault();
      }}
      className="rounded-lg bg-surface-container-high px-3 py-1.5 text-sm font-semibold text-error"
    >
      Supprimer
    </button>
  );
}
