import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** N'accepte qu'un chemin interne, jamais « //domaine-externe ». */
function destinationInterne(valeur: string | null) {
  if (!valeur) return "/tableau-de-bord";
  if (!valeur.startsWith("/") || valeur.startsWith("//") || valeur.includes("\\")) {
    return "/tableau-de-bord";
  }
  return valeur;
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const destination = destinationInterne(requestUrl.searchParams.get("redirect"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(new URL("/connexion?erreur=confirmation", requestUrl.origin));
    }
  }

  return NextResponse.redirect(new URL(destination, requestUrl.origin));
}
