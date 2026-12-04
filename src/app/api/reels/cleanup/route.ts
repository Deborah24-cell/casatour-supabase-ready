import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ReelRow = { id: string; media_url: string; media_path: string | null };

function cheminStorage(url: string) {
  try {
    const u = new URL(url);
    const marqueur = "/reels/";
    const idx = u.pathname.indexOf(marqueur);
    if (idx === -1) return null;
    return u.pathname.slice(idx + marqueur.length);
  } catch {
    return null;
  }
}

async function nettoyer(supabase: SupabaseClient) {
  const maintenant = new Date().toISOString();
  const { data: expires, error } = await supabase
    .from("community_reels")
    .select("id, media_url, media_path")
    .lt("expires_at", maintenant);
  if (error) return { erreur: error.message, supprimes: 0 };

  const lignes = (expires ?? []) as ReelRow[];
  const ids = lignes.map((r) => r.id);
  if (ids.length === 0) return { supprimes: 0 };

  const chemins = lignes
    .map((r) => r.media_path ?? cheminStorage(r.media_url))
    .filter((c): c is string => Boolean(c));

  if (chemins.length > 0) {
    await supabase.storage.from("reels").remove(chemins);
  }

  const { error: errDelete } = await supabase.from("community_reels").delete().in("id", ids);
  if (errDelete) return { erreur: errDelete.message, supprimes: 0 };

  return { supprimes: ids.length };
}

/** Secret fourni soit par l'en-tête dédié, soit par « Authorization: Bearer » (Vercel Cron). */
function secretFourni(request: Request) {
  const dedie = request.headers.get("x-cron-secret")?.trim();
  if (dedie) return dedie;
  const autorisation = request.headers.get("authorization")?.trim() ?? "";
  const prefixe = "bearer ";
  return autorisation.toLowerCase().startsWith(prefixe)
    ? autorisation.slice(prefixe.length).trim()
    : null;
}

async function traiter(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ erreur: "supabase non configure" }, { status: 503 });
  }

  const { url } = getSupabaseConfig();
  const cronSecret = process.env.CRON_SECRET?.trim() || process.env.REELS_CLEANUP_SECRET?.trim();
  const fourni = secretFourni(request);
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  const modeCron = Boolean(cronSecret && fourni === cronSecret && serviceRoleKey);

  if (modeCron && serviceRoleKey) {
    const supabase = createClient(url, serviceRoleKey, { auth: { persistSession: false } });
    const resultat = await nettoyer(supabase);
    if (resultat.erreur) {
      console.error("[Reels cleanup] Erreur:", resultat.erreur);
      return NextResponse.json({ erreur: "Erreur interne" }, { status: 500 });
    }
    return NextResponse.json({ supprimes: resultat.supprimes, mode: "cron" });
  }

  // Mode manuel : session administrateur requise.
  const client = await createServerClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user) return NextResponse.json({ erreur: "non autorise" }, { status: 401 });

  const { data: profil } = await client
    .from("profiles")
    .select("role, est_actif")
    .eq("id", user.id)
    .maybeSingle();
  if (profil?.role !== "administrateur" || profil?.est_actif === false) {
    return NextResponse.json({ erreur: "acces refuse" }, { status: 403 });
  }

  const resultat = await nettoyer(client);
  if (resultat.erreur) {
    console.error("[Reels cleanup] Erreur:", resultat.erreur);
    return NextResponse.json({ erreur: "Erreur interne" }, { status: 500 });
  }
  return NextResponse.json({ supprimes: resultat.supprimes, mode: "admin" });
}

/** Tâche planifiée (Vercel Cron) : Authorization: Bearer $CRON_SECRET. */
export async function GET(request: Request) {
  return traiter(request);
}

export async function POST(request: Request) {
  return traiter(request);
}
