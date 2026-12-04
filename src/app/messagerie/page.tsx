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
  searchParams: Promise<{ conversation?: string; destinataire?: string; offre?: string }>;
}) {
  const { conversation, destinataire, offre } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const chemin = destinataire
    ? `/messagerie?destinataire=${encodeURIComponent(destinataire)}${offre ? `&offre=${encodeURIComponent(offre)}` : ""}`
    : "/messagerie";
  if (!user) redirect(`/connexion?redirect=${encodeURIComponent(chemin)}`);

  let erreurContactInitiale: string | null = null;
  if (!conversation && destinataire) {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(destinataire)) {
      erreurContactInitiale = "Le profil demandé n’est pas valide.";
    } else {
      const { data: nouvelleConversation, error } = await supabase.rpc(
        "demarrer_conversation",
        { p_autre: destinataire, p_offre_ref: offre?.slice(0, 120) ?? null },
      );
      if (error) {
        erreurContactInitiale = error.message;
      } else if (typeof nouvelleConversation === "string") {
        redirect(`/messagerie?conversation=${encodeURIComponent(nouvelleConversation)}`);
      }
    }
  }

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
      <MessagerieApp
        moiId={user.id}
        moiNom={nom}
        conversationInitiale={conversation ?? null}
        erreurContactInitiale={erreurContactInitiale}
      />
    </div>
  );
}
