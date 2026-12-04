import { timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { envoyerEmailNotification } from "@/lib/resend";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type WebhookRow = Record<string, unknown>;

type NotificationWebhook = {
  type?: string;
  schema?: string;
  table?: string;
  record?: WebhookRow | null;
  old_record?: WebhookRow | null;
};

function secretValide(fourni: string | null, attendu: string) {
  if (!fourni) return false;
  const fourniBuffer = Buffer.from(fourni);
  const attenduBuffer = Buffer.from(attendu);
  return (
    fourniBuffer.length === attenduBuffer.length &&
    timingSafeEqual(fourniBuffer, attenduBuffer)
  );
}

function lienNotification(targetUrl: unknown) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kasaconnect-havensyn.netlify.app";
  const base = new URL(siteUrl);
  if (typeof targetUrl !== "string" || !targetUrl.startsWith("/")) {
    return new URL("/notifications", base).toString();
  }

  try {
    const lien = new URL(targetUrl, base);
    return lien.origin === base.origin ? lien.toString() : new URL("/notifications", base).toString();
  } catch {
    return new URL("/notifications", base).toString();
  }
}

export async function POST(request: Request) {
  const webhookSecret = process.env.NOTIFICATION_WEBHOOK_SECRET?.trim();
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook non configuré" }, { status: 503 });
  }
  if (!secretValide(request.headers.get("x-notification-webhook-secret"), webhookSecret)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  let payload: NotificationWebhook;
  try {
    payload = (await request.json()) as NotificationWebhook;
  } catch {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }

  if (payload.schema !== "public" || payload.table !== "notifications") {
    return NextResponse.json({ error: "Événement ignoré" }, { status: 400 });
  }

  const notification = payload.record;
  const ancienneNotification = payload.old_record;
  const estNouvelle =
    payload.type === "INSERT" ||
    (payload.type === "UPDATE" &&
      ancienneNotification?.created_at !== notification?.created_at);
  if (
    !estNouvelle ||
    !notification ||
    typeof notification.id !== "string" ||
    typeof notification.user_id !== "string" ||
    typeof notification.categorie !== "string" ||
    notification.lu !== false
  ) {
    return NextResponse.json({ success: true, skipped: true });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: "Supabase serveur non configuré" }, { status: 503 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: preference, error: preferenceError } = await supabase
    .from("notification_preferences")
    .select("email_enabled")
    .eq("user_id", notification.user_id)
    .eq("categorie", notification.categorie)
    .maybeSingle();
  if (preferenceError) {
    console.error("[Notification email] Erreur lecture préférence:", preferenceError.message);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }
  if (!preference?.email_enabled) {
    return NextResponse.json({ success: true, skipped: true });
  }

  const { data: userResult, error: userError } = await supabase.auth.admin.getUserById(
    notification.user_id,
  );
  if (userError) {
    console.error("[Notification email] Erreur lecture utilisateur:", userError.message);
    return NextResponse.json({ error: "Erreur interne" }, { status: 500 });
  }

  const email = userResult.user?.email;
  const titre = typeof notification.titre === "string" ? notification.titre.trim() : "";
  if (!email || !titre) {
    return NextResponse.json({ success: true, skipped: true });
  }

  const data = await envoyerEmailNotification({
    clientEmail: email,
    titre,
    contenu: typeof notification.contenu === "string" ? notification.contenu : null,
    lien: lienNotification(notification.target_url),
  });
  if (!data) {
    return NextResponse.json({ error: "Envoi Resend impossible" }, { status: 502 });
  }

  return NextResponse.json({ success: true });
}
