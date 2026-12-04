import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MessagerieApp } from "@/components/messagerie-app";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Messagerie",
  description:
    "Échangez en privé avec les voyageurs, guides, artisans et gérants d’établissement de KasaConnect.",
};

export default async function MessageriePage({
  searchParams,
}: {
  searchParams: Promise<{ conversation?: string }>;
}) {
  const { conversation } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion?redirect=/messagerie");

  const { data: profil } = await supabase
    .from("profiles")
    .select("prenom, nom")
    .eq("id", user.id)
    .maybeSingle();

  const nom =
    [profil?.prenom, profil?.nom].filter(Boolean).join(" ") ||
    user.email?.split("@")[0] ||
    "Membre KasaConnect";

  return (
    <div className="bg-sable-50/70">
      <MessagerieApp moiId={user.id} moiNom={nom} conversationInitiale={conversation ?? null} />
    </div>
  );
}
