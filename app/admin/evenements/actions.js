"use server";

import { redirect } from "next/navigation";
import { exigerAdmin } from "@/lib/admin";

const CATEGORIES = ["politique", "securite", "economie", "diplomatie"];
const PAYS = ["BF", "ML", "NE", "AES"];
const TYPES_SOURCE = ["officiel", "presse", "academique"];

// Même règle que min_sources dans la base de données (script SQL).
const MIN_SOURCES = 2;

function fabriquerSlug(titre, date) {
  const base = titre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
  return `${base || "evenement"}-${date.slice(0, 4)}`;
}

function messageErreur(erreur) {
  if (erreur.code === "23505") {
    return "Un événement avec le même titre et la même année existe déjà.";
  }
  if (erreur.code === "23514") {
    return "Un champ ne respecte pas les limites : titre de 5 à 200 caractères, résumé de 10 à 600 caractères, liens commençant par http.";
  }
  return `Erreur : ${erreur.message}`;
}

// Lit et vérifie le formulaire (création et modification).
function lireFormulaire(formData) {
  const texte = (nom) => String(formData.get(nom) ?? "").trim();

  const titre = texte("titre");
  const date = texte("date_evenement");
  const resume = texte("resume");
  const categorie = texte("categorie");
  const importance = Number(texte("importance") || 2);
  const lienMedia = texte("lien_media");
  const pays = formData
    .getAll("pays")
    .map(String)
    .filter((p) => PAYS.includes(p));

  if (titre.length < 5) {
    return { erreur: "Le titre doit faire au moins 5 caractères." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { erreur: "Choisis la date de l’événement." };
  }
  if (resume.length < 10 || resume.length > 600) {
    return { erreur: "Le résumé doit faire entre 10 et 600 caractères." };
  }
  if (!CATEGORIES.includes(categorie)) {
    return { erreur: "Choisis une catégorie." };
  }
  if (![1, 2, 3].includes(importance)) {
    return { erreur: "L’importance doit être 1, 2 ou 3." };
  }
  if (pays.length === 0) {
    return { erreur: "Coche au moins un pays concerné." };
  }
  if (lienMedia && !/^https?:\/\//i.test(lienMedia)) {
    return { erreur: "Le lien média doit commencer par http:// ou https://." };
  }

  const nouvellesSources = [];
  for (let i = 1; i <= 3; i++) {
    const source = {
      titre: texte(`source_titre_${i}`),
      editeur: texte(`source_editeur_${i}`),
      url: texte(`source_url_${i}`),
      type: texte(`source_type_${i}`),
      date_publication: texte(`source_date_${i}`),
    };
    const remplie =
      source.titre || source.editeur || source.url || source.date_publication;
    if (!remplie) continue;

    if (
      !source.titre ||
      !source.editeur ||
      !source.url ||
      !TYPES_SOURCE.includes(source.type)
    ) {
      return {
        erreur: `Nouvelle source ${i} : le titre, l’éditeur, le lien et le type sont obligatoires.`,
      };
    }
    if (!/^https?:\/\//i.test(source.url)) {
      return {
        erreur: `Nouvelle source ${i} : le lien doit commencer par http:// ou https://.`,
      };
    }
    nouvellesSources.push(source);
  }

  return {
    champs: {
      titre,
      date_evenement: date,
      lieu: texte("lieu") || null,
      resume,
      points_cles: texte("points_cles")
        .split("\n")
        .map((ligne) => ligne.trim())
        .filter(Boolean),
      contexte_avant: texte("contexte_avant") || null,
      contexte_evenement: texte("contexte_evenement") || null,
      contexte_impact: texte("contexte_impact") || null,
      lien_media: lienMedia || null,
      categorie,
      importance,
    },
    statut: texte("statut") === "publie" ? "publie" : "brouillon",
    pays,
    nouvellesSources,
    sourcesExistantes: [
      ...new Set(formData.getAll("sources_existantes").map(String)),
    ],
    retirer: formData.getAll("retirer_source").map(String),
  };
}

async function creerSources(supabase, sources) {
  const { data, error } = await supabase
    .from("sources")
    .insert(
      sources.map((s) => ({
        titre: s.titre,
        editeur: s.editeur,
        url: s.url,
        type: s.type,
        date_publication: s.date_publication || null,
      }))
    )
    .select("id");
  return { ids: (data ?? []).map((s) => s.id), erreur: error };
}

// ---------------------------------------------------------------------
// Création
// ---------------------------------------------------------------------
export async function creerEvenement(formData) {
  const { supabase } = await exigerAdmin();

  const lu = lireFormulaire(formData);
  if (lu.erreur) return { erreur: lu.erreur };

  const total = lu.nouvellesSources.length + lu.sourcesExistantes.length;
  if (lu.statut === "publie" && total < MIN_SOURCES) {
    return {
      erreur: `Pour publier, il faut au moins ${MIN_SOURCES} sources. Choisis « Brouillon » ou ajoute des sources.`,
    };
  }

  // 1. L’événement (toujours créé en brouillon d’abord)
  const { data: evenement, error: erreurEvenement } = await supabase
    .from("events")
    .insert({
      ...lu.champs,
      slug: fabriquerSlug(lu.champs.titre, lu.champs.date_evenement),
      statut: "brouillon",
    })
    .select("id")
    .single();
  if (erreurEvenement) return { erreur: messageErreur(erreurEvenement) };

  const annuler = async (sourceIds) => {
    await supabase.from("events").delete().eq("id", evenement.id);
    if (sourceIds.length > 0) {
      await supabase.from("sources").delete().in("id", sourceIds);
    }
  };

  // 2. Les pays
  const { error: erreurPays } = await supabase
    .from("event_countries")
    .insert(lu.pays.map((p) => ({ event_id: evenement.id, pays: p })));
  if (erreurPays) {
    await annuler([]);
    return { erreur: messageErreur(erreurPays) };
  }

  // 3. Les sources : nouvelles + déjà existantes
  let nouveauxIds = [];
  if (lu.nouvellesSources.length > 0) {
    const resultat = await creerSources(supabase, lu.nouvellesSources);
    if (resultat.erreur) {
      await annuler([]);
      return { erreur: messageErreur(resultat.erreur) };
    }
    nouveauxIds = resultat.ids;
  }

  const idsALier = [...nouveauxIds, ...lu.sourcesExistantes];
  if (idsALier.length > 0) {
    const { error: erreurLiens } = await supabase
      .from("event_sources")
      .insert(idsALier.map((id) => ({ event_id: evenement.id, source_id: id })));
    if (erreurLiens) {
      await annuler(nouveauxIds);
      return { erreur: messageErreur(erreurLiens) };
    }
  }

  // 4. Publication (la base vérifie aussi qu’il y a assez de sources)
  if (lu.statut === "publie") {
    const { error: erreurPublication } = await supabase
      .from("events")
      .update({ statut: "publie" })
      .eq("id", evenement.id);
    if (erreurPublication) {
      return {
        erreur: `L’événement est enregistré en brouillon (visible dans la liste), mais la publication a été refusée : ${erreurPublication.message}`,
      };
    }
  }

  redirect("/admin?cree=1");
}

// ---------------------------------------------------------------------
// Modification (l’adresse « slug » ne change jamais, pour ne pas casser les liens)
// ---------------------------------------------------------------------
export async function modifierEvenement(id, formData) {
  const { supabase } = await exigerAdmin();

  const lu = lireFormulaire(formData);
  if (lu.erreur) return { erreur: lu.erreur };

  const { data: actuel } = await supabase
    .from("events")
    .select("id, statut")
    .eq("id", id)
    .maybeSingle();
  if (!actuel) return { erreur: "Événement introuvable." };

  const { data: liensActuels } = await supabase
    .from("event_sources")
    .select("source_id")
    .eq("event_id", id);
  const { data: paysActuels } = await supabase
    .from("event_countries")
    .select("pays")
    .eq("event_id", id);

  const idsActuels = (liensActuels ?? []).map((l) => l.source_id);
  const idsConserves = idsActuels.filter((s) => !lu.retirer.includes(s));
  const idsAjoutes = lu.sourcesExistantes.filter(
    (s) => !idsConserves.includes(s)
  );
  const total =
    idsConserves.length + idsAjoutes.length + lu.nouvellesSources.length;

  if (lu.statut === "publie" && total < MIN_SOURCES) {
    return {
      erreur: `Un événement publié doit garder au moins ${MIN_SOURCES} sources (il en aurait ${total}). Ajoute des sources ou passe-le en brouillon.`,
    };
  }

  // 1. Les champs de l’événement
  const { error: erreurChamps } = await supabase
    .from("events")
    .update(lu.champs)
    .eq("id", id);
  if (erreurChamps) return { erreur: messageErreur(erreurChamps) };

  // 2. Les pays (on ajoute et on retire seulement la différence)
  const anciensPays = (paysActuels ?? []).map((p) => p.pays);
  const paysARetirer = anciensPays.filter((p) => !lu.pays.includes(p));
  const paysAAjouter = lu.pays.filter((p) => !anciensPays.includes(p));

  if (paysARetirer.length > 0) {
    const { error } = await supabase
      .from("event_countries")
      .delete()
      .eq("event_id", id)
      .in("pays", paysARetirer);
    if (error) return { erreur: messageErreur(error) };
  }
  if (paysAAjouter.length > 0) {
    const { error } = await supabase
      .from("event_countries")
      .insert(paysAAjouter.map((p) => ({ event_id: id, pays: p })));
    if (error) return { erreur: messageErreur(error) };
  }

  // 3. Les sources : retirer, créer, lier
  if (lu.retirer.length > 0) {
    const { error } = await supabase
      .from("event_sources")
      .delete()
      .eq("event_id", id)
      .in("source_id", lu.retirer);
    if (error) return { erreur: messageErreur(error) };
  }

  let nouveauxIds = [];
  if (lu.nouvellesSources.length > 0) {
    const resultat = await creerSources(supabase, lu.nouvellesSources);
    if (resultat.erreur) return { erreur: messageErreur(resultat.erreur) };
    nouveauxIds = resultat.ids;
  }

  const idsALier = [...idsAjoutes, ...nouveauxIds];
  if (idsALier.length > 0) {
    const { error } = await supabase
      .from("event_sources")
      .insert(idsALier.map((sid) => ({ event_id: id, source_id: sid })));
    if (error) return { erreur: messageErreur(error) };
  }

  // 4. Le statut en dernier (passer en « publié » est vérifié par la base)
  if (lu.statut !== actuel.statut) {
    const { error } = await supabase
      .from("events")
      .update({ statut: lu.statut })
      .eq("id", id);
    if (error) {
      return {
        erreur: `Les modifications sont enregistrées, mais le changement de statut a été refusé : ${error.message}`,
      };
    }
  }

  redirect("/admin?modifie=1");
}

// ---------------------------------------------------------------------
// Suppression logique et restauration (rien n’est effacé définitivement)
// ---------------------------------------------------------------------
export async function supprimerEvenement(formData) {
  const { supabase } = await exigerAdmin();
  const id = String(formData.get("id") ?? "");

  const { error } = await supabase
    .from("events")
    .update({ supprime_le: new Date().toISOString() })
    .eq("id", id);

  redirect(error ? "/admin?erreur=1" : "/admin?supprime=1");
}

export async function restaurerEvenement(formData) {
  const { supabase } = await exigerAdmin();
  const id = String(formData.get("id") ?? "");

  const { error } = await supabase
    .from("events")
    .update({ supprime_le: null })
    .eq("id", id);

  redirect(error ? "/admin?erreur=1" : "/admin?restaure=1");
}
