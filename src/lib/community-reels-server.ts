import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Reel } from "@/lib/community-reels";

type LigneReel = {
  id: string;
  user_id: string;
  auteur: string;
  role: string | null;
  initiales: string | null;
  texte: string | null;
  lieu: string | null;
  visibilite: string | null;
  media_url: string;
  media_path: string | null;
  media_type: string;
  created_at: string;
  expires_at: string;
};

/** Chemin Storage d'un média Reel, à partir de son URL publique historique. */
function cheminDepuisUrl(url: string) {
  const marqueur = "/reels/";
  const index = url.indexOf(marqueur);
  if (index === -1) return null;
  return decodeURIComponent(url.slice(index + marqueur.length).split(/[?#]/)[0]);
}

export async function chargerReels(): Promise<Reel[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("community_reels")
      .select(
        "id, user_id, auteur, role, initiales, texte, lieu, visibilite, media_url, media_path, media_type, created_at, expires_at",
      )
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(50);
    if (error || !data) return [];

    const lignes = data as LigneReel[];
    return await Promise.all(
      lignes.map(async (ligne) => {
        const chemin = ligne.media_path ?? cheminDepuisUrl(ligne.media_url);
        let mediaUrl = ligne.media_url;
        if (chemin) {
          // Bucket privé : l'URL signée n'est délivrée que pour un Reel encore actif,
          // et devient invalide d'elle-même une heure plus tard.
          const { data: signe } = await supabase.storage
            .from("reels")
            .createSignedUrl(chemin, 3600);
          if (signe?.signedUrl) mediaUrl = signe.signedUrl;
        }
        return {
          id: ligne.id,
          userId: ligne.user_id,
          auteur: ligne.auteur,
          role: ligne.role ?? "Membre KasaConnect",
          initiales: ligne.initiales ?? ligne.auteur.slice(0, 2).toUpperCase(),
          texte: ligne.texte ?? "",
          lieu: ligne.lieu ?? "Casamance",
          visibilite: ligne.visibilite ?? "Public",
          mediaUrl,
          mediaPath: chemin ?? undefined,
          mediaType: ligne.media_type === "video" ? ("video" as const) : ("image" as const),
          createdAt: ligne.created_at,
          expiresAt: ligne.expires_at,
        };
      }),
    );
  } catch {
    return [];
  }
}
