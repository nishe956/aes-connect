// Catégories : texte + couleur (la couleur n’est jamais seule : le nom est toujours affiché).
export const CATEGORIES = {
  politique: { label: "Politique", classes: "bg-[#dce8f5] text-[#24445f]" },
  securite: { label: "Sécurité", classes: "bg-[#fbe3d8] text-[#8a3a14]" },
  economie: { label: "Économie", classes: "bg-[#fcf0c8] text-[#6b5200]" },
  diplomatie: { label: "Diplomatie", classes: "bg-[#d4f1ef] text-[#0b5a56]" },
};

export const NOMS_PAYS = {
  BF: "Burkina Faso",
  ML: "Mali",
  NE: "Niger",
  AES: "AES",
};

export const FILTRES_PAYS = ["BF", "ML", "NE"];

export const TYPES_SOURCE = {
  officiel: "Officiel",
  presse: "Presse",
  academique: "Académique",
};

// Texte lisible pour une liste de pays : « Burkina Faso, Mali, Niger »
export function nomsDesPays(codes) {
  const ordre = ["BF", "ML", "NE", "AES"];
  return ordre
    .filter((code) => codes.includes(code))
    .map((code) => NOMS_PAYS[code])
    .join(", ");
}
