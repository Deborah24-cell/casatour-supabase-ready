import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { NotificationsCenter } from "@/components/notifications-center";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Mes notifications",
  description: "Messages, réservations, commandes, communauté et décisions administratives.",
};

export default async function NotificationsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion?redirect=/notifications");

  return (
    <div className="bg-sable-50/70 pb-8">
      <div className="container-x pt-6 lg:pt-8">
        <nav aria-label="Fil d’Ariane" className="text-[0.625rem] text-encre/40">
          <Link href="/" className="transition-colors hover:text-vert">
            Accueil
          </Link>
          <span className="px-2 text-encre/25">/</span>
          <span className="text-encre/60">Mes notifications</span>
        </nav>

        <header className="mt-3 rounded-2xl bg-marine px-5 py-5 text-sable">
          <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-ocre-400">
            Centre de notifications
          </p>
          <h1 className="mt-1.5 font-display text-2xl leading-tight sm:text-3xl">Mes notifications</h1>
          <p className="mt-1.5 max-w-2xl text-[0.75rem] leading-relaxed text-sable/60">
            Retrouvez les messages privés, les réponses à vos réservations, les commandes, la
            communauté et les décisions de l’administration. Les notifications arrivent en temps
            réel dans la cloche de la navigation.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/messagerie" className="btn btn-light !py-2 !text-[0.6875rem]">
              Ouvrir la messagerie
            </Link>
            <Link
              href="/aide"
              className="btn border border-sable/25 text-sable !py-2 !text-[0.6875rem] hover:bg-sable/10"
            >
              Aide et confidentialité
            </Link>
          </div>
        </header>

        <div className="mt-4">
          <NotificationsCenter />
        </div>
      </div>
    </div>
  );
}
