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
  media_type: string;
  created_at: string;
  expires_at: string;
};

export async function chargerReels(): Promise<Reel[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("community_reels")
      .select("id, user_id, auteur, role, initiales, texte, lieu, visibilite, media_url, media_type, created_at, expires_at")
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(50);
    if (error || !data) return [];
    return (data as LigneReel[]).map((ligne) => ({
      id: ligne.id,
      userId: ligne.user_id,
      auteur: ligne.auteur,
      role: ligne.role ?? "Membre KasaConnect",
      initiales: ligne.initiales ?? ligne.auteur.slice(0, 2).toUpperCase(),
      texte: ligne.texte ?? "",
      lieu: ligne.lieu ?? "Casamance",
      visibilite: ligne.visibilite ?? "Public",
      mediaUrl: ligne.media_url,
      mediaType: ligne.media_type === "video" ? "video" : "image",
      createdAt: ligne.created_at,
      expiresAt: ligne.expires_at,
    }));
  } catch {
    return [];
  }
}