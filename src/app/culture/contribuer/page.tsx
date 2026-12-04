import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CultureContributionForm } from "@/components/culture-contribution-form";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Proposer un contenu culturel",
  description:
    "Proposez une fiche ou un événement culturel à la validation de l’administration KasaConnect.",
};

export default async function ContribuerCulturePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/culture/contribuer");

  const { data: categories } = await supabase
    .from("cultural_categories")
    .select("id, name")
    .order("ordre");

  return (
    <div className="bg-sable-50/70 pb-10">
      <div className="container-x max-w-3xl pt-7">
        <nav aria-label="Fil d’Ariane" className="text-[0.625rem] text-encre/40">
          <Link href="/" className="hover:text-vert">Accueil</Link>
          <span className="px-2 text-encre/25">/</span>
          <Link href="/culture" className="hover:text-vert">Culture</Link>
          <span className="px-2 text-encre/25">/</span>
          <span className="text-encre/60">Contribuer</span>
        </nav>

        <header className="mt-3 rounded-2xl bg-marine px-5 py-5 text-sable">
          <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-ocre-400">
            Patrimoine vivant
          </p>
          <h1 className="mt-1.5 font-display text-2xl leading-tight sm:text-3xl">
            Proposer un contenu culturel
          </h1>
          <p className="mt-1.5 max-w-xl text-[0.75rem] leading-relaxed text-sable/60">
            Vous êtes guide, artisan, association, chercheur ou habitant ? Proposez une fiche ou un
            événement documenté. Toute contribution est relue avant publication et peut être
            retirée à la demande d’une communauté.
          </p>
        </header>

        <div className="mt-4">
          <CultureContributionForm categories={(categories ?? []) as { id: string; name: string }[]} />
        </div>
      </div>
    </div>
  );
}
