import type { Publication } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

type LignePublication = {
  id: string;
  auteur: string;
  role: string | null;
  initiales: string | null;
  texte: string;
  lieu: string | null;
  visibilite: string | null;
  images: string[] | null;
  video_url: string | null;
  user_id: string;
  created_at: string;
};

function tempsRelatif(date: string) {
  const secondes = Math.max(0, (Date.now() - new Date(date).getTime()) / 1000);
  if (secondes < 60) return "À l'instant";
  if (secondes < 3600) return `Il y a ${Math.floor(secondes / 60)} min`;
  if (secondes < 86_400) return `Il y a ${Math.floor(secondes / 3600)} h`;
  if (secondes < 7 * 86_400) return `Il y a ${Math.floor(secondes / 86_400)} j`;
  return new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

/**
 * Publications enregistrées sur Supabase. Sans configuration, le fil reste
 * alimenté par les publications de démonstration.
 */
export async function chargerPublications(): Promise<Publication[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const supabase = await createClient();
        const { data, error } = await supabase
      .from("community_posts")
      .select("id, user_id, auteur, role, initiales, texte, lieu, visibilite, images, video_url, created_at")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error || !data) return [];

    return (data as LignePublication[]).map((ligne) => ({
      id: ligne.id,
      userId: ligne.user_id,
      auteur: ligne.auteur,
      role: ligne.role ?? "Membre KasaConnect",
      initiales: ligne.initiales ?? ligne.auteur.slice(0, 2).toUpperCase(),
      temps: tempsRelatif(ligne.created_at),
      texte: ligne.texte,
      lieu: ligne.lieu ?? "Casamance",
      reactions: [],
      commentaires: 0,
      images: ligne.images && ligne.images.length > 0 ? ligne.images : undefined,
      image: ligne.images?.[0],
      video: ligne.video_url ?? undefined,
      visibilite: ligne.visibilite ?? "Public",
    }));
  } catch {
    return [];
  }
}
