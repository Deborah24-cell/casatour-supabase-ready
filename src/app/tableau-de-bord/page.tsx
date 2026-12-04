import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { espacePourProfil } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Tableau de bord",
  description: "Redirection vers l’espace KasaConnect correspondant à votre compte.",
};

export default async function TableauDeBordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion?redirect=/tableau-de-bord");

  const [{ data: profil }, { data: dossiers }] = await Promise.all([
    supabase.from("profiles").select("role, metier, permissions").eq("id", user.id).maybeSingle(),
    supabase
      .from("professional_applications")
      .select("metier, statut")
      .eq("user_id", user.id),
  ]);

  redirect(espacePourProfil(profil, dossiers ?? [], { versEspacePro: true }));
}
