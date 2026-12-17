"use server";

import { redirect } from "next/navigation";
import { exigerAdmin } from "@/lib/admin";

const STATUTS = ["nouvelle", "en_examen", "traitee", "rejetee"];

export async function changerStatutSuggestion(formData) {
  const { supabase } = await exigerAdmin();
  const id = String(formData.get("id") ?? "");
  const statut = String(formData.get("statut") ?? "");

  if (STATUTS.includes(statut)) {
    await supabase.from("suggestions").update({ statut }).eq("id", id);
  }
  redirect("/admin/suggestions");
}
