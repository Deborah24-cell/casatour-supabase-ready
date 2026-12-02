import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { espacePourRole, normaliserRole } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Tableau de bord",
  description: "Redirection vers l’espace CasaTour correspondant à votre rôle.",
};

export default async function TableauDeBordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion?redirect=/tableau-de-bord");

  const { data: profil } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  redirect(espacePourRole(normaliserRole(profil?.role)));
}
