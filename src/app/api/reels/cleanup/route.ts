import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET?.trim() || process.env.REELS_CLEANUP_SECRET?.trim();
  if (secret) {
    const fourni = request.headers.get("x-cron-secret")?.trim();
    if (fourni !== secret) return NextResponse.json({ erreur: "non autorise" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ erreur: "supabase non configure" }, { status: 503 });
  }

  const supabase = await createClient();
  const maintenant = new Date().toISOString();
  const { data: expires, error } = await supabase
    .from("community_reels")
    .select("id, media_url")
    .lt("expires_at", maintenant);
  if (error) return NextResponse.json({ erreur: error.message }, { status: 500 });

  const ids = (expires ?? []).map((r) => r.id);
  if (ids.length === 0) return NextResponse.json({ supprimes: 0 });

  const chemins: string[] = [];
  for (const row of expires ?? []) {
    try {
      const u = new URL(row.media_url);
      const marqueur = "/reels/";
      const idx = u.pathname.indexOf(marqueur);
      if (idx !== -1) chemins.push(u.pathname.slice(idx + marqueur.length));
    } catch { /* ignore */ }
  }
  if (chemins.length > 0) await supabase.storage.from("reels").remove(chemins);

  const { error: errDelete } = await supabase.from("community_reels").delete().in("id", ids);
  if (errDelete) return NextResponse.json({ erreur: errDelete.message }, { status: 500 });

  return NextResponse.json({ supprimes: ids.length });
}