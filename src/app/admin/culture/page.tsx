import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminCulture } from "@/components/admin-culture";
import { AdminShell } from "@/components/admin-shell";
import { createClient } from "@/lib/supabase/server";
import { estModerateur, normaliserRole } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Administration Culture",
  description: "Gestion des fiches, événements, catégories et contributions culturelles.",
};

export default async function AdminCulturePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion?redirect=/admin/culture");

  const { data: profil } = await supabase
    .from("profiles")
    .select("prenom, nom, role, est_actif")
    .eq("id", user.id)
    .maybeSingle();

  if (!estModerateur(profil) || profil?.est_actif === false) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-20">
        <p className="text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-encre/40">
          Administration
        </p>
        <h1 className="mt-3 text-2xl font-semibold text-encre">Accès refusé</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-encre/60">
          La gestion de la rubrique Culture est réservée à l’administration et à la modération.
          Le contrôle est effectué côté serveur et confirmé par les politiques RLS.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/culture" className="btn btn-primary">
            Voir la rubrique Culture
          </Link>
          <Link href="/tableau-de-bord" className="btn btn-ghost">
            Mon espace
          </Link>
        </div>
      </section>
    );
  }

  const nom =
    [profil?.prenom, profil?.nom].filter(Boolean).join(" ") || user.email || "Administration";
  const initiales = nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0]?.toUpperCase() ?? "")
    .join("");
  const dateJour = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <AdminShell
      nom={nom}
      email={user.email ?? "—"}
      initiales={initiales || "A"}
      dateJour={dateJour}
      espacePro={normaliserRole(profil?.role) === "administrateur"}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/admin" className="text-[0.7rem] font-semibold text-ocre hover:text-vert">
          ← Retour à la console d’administration
        </Link>
        <span className="rounded-full bg-sable-100 px-3 py-1 text-[0.6rem] font-semibold uppercase tracking-wider text-encre/45">
          {normaliserRole(profil?.role) === "administrateur" ? "Administrateur principal" : "Modération"}
        </span>
      </div>
      <AdminCulture />
    </AdminShell>
  );
}
