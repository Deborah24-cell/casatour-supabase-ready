import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@/lib/supabase/config";

/**
 * Pages consultables sans compte : l'accueil (vitrine), la connexion,
 * l'inscription, le mot de passe oublié, ainsi que les pages légales,
 * d'aide, de contact, Culture et Communauté. Tout le reste demande une session.
 */
const routesPubliques = [
  "/",
  "/connexion",
  "/inscription",
  "/mot-de-passe",
  "/legal",
  "/aide",
  "/contact",
  "/culture",
  "/communaute",
];

function estRoutePublique(pathname: string) {
  if (pathname.startsWith("/auth/")) return true;
  return routesPubliques.some(
    (route) => pathname === route || (route !== "/" && pathname.startsWith(`${route}/`)),
  );
}

function estPageDeConnexion(pathname: string) {
  return pathname === "/connexion" || pathname === "/inscription";
}

export async function middleware(request: NextRequest) {
  const { url, anonKey } = getSupabaseConfig();
  if (!url || !anonKey) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { pathname, search } = request.nextUrl;

  // Optimisation : on ne vérifie la session (getUser, qui rafraîchit les cookies)
  // que sur les routes protégées et les pages d'authentification. Sur les pages
  // publiques (accueil, légal, aide, contact…), on évite l'appel réseau tout en
  // conservant la protection réelle des routes privées. La session se rafraîchit
  // à la prochaine page protégée visitée.
  const routeProtegeeOuAuth =
    !estRoutePublique(pathname) || estPageDeConnexion(pathname);

  let user: { id: string } | null = null;
  if (routeProtegeeOuAuth) {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  }

  // Déjà connecté : inutile de repasser par le formulaire, on ouvre la communauté.
  if (user && estPageDeConnexion(pathname)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/communaute";
    redirectUrl.search = "";
    return NextResponse.redirect(redirectUrl);
  }

  // Visiteur sans session sur une page protégée : direction la connexion.
  if (!user && !estRoutePublique(pathname)) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/connexion";
    redirectUrl.search = "";
    redirectUrl.searchParams.set("redirect", `${pathname}${search}`);
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  // Toutes les pages, sauf les fichiers statiques et les routes API techniques.
  matcher: [
    "/((?!_next/static|_next/image|images|api|favicon.ico|icon.png|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|txt|xml|woff2?)$).*)",
  ],
};
