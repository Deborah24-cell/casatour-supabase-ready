export type Reel = {
  id: string;
  userId: string;
  auteur: string;
  role: string;
  initiales: string;
  texte: string;
  lieu: string;
  visibilite: string;
  mediaUrl: string;
  mediaPath?: string;
  mediaType: "image" | "video";
  createdAt: string;
  expiresAt: string;
};

export function tempsRestant(expiration: string) {
  const ms = new Date(expiration).getTime() - Date.now();
  if (ms <= 0) return "Expiré";
  const heures = Math.floor(ms / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  if (heures >= 1) return `${heures} h restantes${minutes > 0 ? ` (${minutes} min)` : ""}`;
  if (minutes >= 1) return `${minutes} min restantes`;
  return "Quelques secondes restantes";
}
