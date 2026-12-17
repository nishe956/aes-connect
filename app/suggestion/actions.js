"use server";

import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";

export async function envoyerSuggestion(formData) {
  const texte = (nom) => String(formData.get(nom) ?? "").trim();

  // Piège à robots : ce champ est invisible, une vraie personne ne le remplit pas.
  if (texte("site_web")) redirect("/suggestion/merci");

  const message = texte("message");
  const lien = texte("lien_source");
  const email = texte("email");
  const evenementId = texte("evenement_id");

  if (message.length < 10 || message.length > 2000) {
    return { erreur: "Ton message doit faire entre 10 et 2000 caractères." };
  }
  if (lien && !/^https?:\/\//i.test(lien)) {
    return { erreur: "Le lien doit commencer par http:// ou https://." };
  }
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { erreur: "Cette adresse e-mail ne semble pas valide." };
  }
  if (
    evenementId &&
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      evenementId
    )
  ) {
    return { erreur: "L’événement choisi n’est pas valide." };
  }

  const { error } = await supabase.from("suggestions").insert({
    event_id: evenementId || null,
    message,
    lien_source: lien || null,
    email: email || null,
  });

  if (error) {
    return { erreur: "L’envoi a échoué. Réessaie dans quelques instants." };
  }

  redirect("/suggestion/merci");
}
