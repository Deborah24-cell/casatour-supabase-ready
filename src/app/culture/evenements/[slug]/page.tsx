import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Evenement = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  location: string | null;
  territory: string | null;
  start_date: string;
  end_date: string | null;
  start_time: string | null;
  organizer_name: string | null;
  cover_image: string | null;
  conditions: string | null;
  contact: string | null;
  cultural_categories: { name: string; slug: string } | null;
};

function dateLongue(date: string) {
  const valeur = new Date(`${date}T12:00:00`);
  if (Number.isNaN(valeur.getTime())) return date;
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(valeur);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("cultural_events")
    .select("title, description")
    .eq("slug", slug)
    .eq("status", "publie")
    .maybeSingle();
  if (!data) return { title: "Événement culturel introuvable" };
  return { title: data.title, description: data.description ?? "Agenda culturel de la Casamance." };
}

export default async function EvenementCulturePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("cultural_events")
    .select(
      "id, title, slug, description, location, territory, start_date, end_date, start_time, organizer_name, cover_image, conditions, contact, cultural_categories(name, slug)",
    )
    .eq("slug", slug)
    .eq("status", "publie")
    .maybeSingle();

  if (error || !data) notFound();
  const evenement = data as unknown as Evenement;

  return (
    <div className="pb-12">
      <div className="relative isolate min-h-[20rem] overflow-hidden bg-marine text-sable">
        {evenement.cover_image ? (
          <Image
            src={evenement.cover_image}
            alt={evenement.title}
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover opacity-45"
          />
        ) : (
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_25%_10%,#1b3d5c,#0b1e31)]" />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-marine via-marine/70 to-marine/20" />
        <div className="container-x flex min-h-[20rem] flex-col justify-end py-10">
          <nav aria-label="Fil d’Ariane" className="text-[0.625rem] text-sable/55">
            <Link href="/" className="hover:text-sable">Accueil</Link>
            <span className="px-2">/</span>
            <Link href="/culture" className="hover:text-sable">Culture</Link>
            <span className="px-2">/</span>
            <Link href="/culture#agenda" className="hover:text-sable">Agenda</Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">{evenement.title}</span>
          </nav>
          {evenement.cultural_categories && (
            <p className="mt-4 text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-ocre-400">
              {evenement.cultural_categories.name}
            </p>
          )}
          <h1 className="mt-2 max-w-3xl font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">
            {evenement.title}
          </h1>
          <p className="mt-3 text-[0.8125rem] text-sable/70">
            {dateLongue(evenement.start_date)}
            {evenement.end_date && evenement.end_date !== evenement.start_date
              ? ` — ${dateLongue(evenement.end_date)}`
              : ""}
            {evenement.start_time ? ` · ${evenement.start_time.slice(0, 5)}` : ""}
          </p>
        </div>
      </div>

      <div className="container-x mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        <div className="min-w-0 space-y-4">
          <h2 className="font-display text-xl text-vert">À propos de l’événement</h2>
          {evenement.description ? (
            evenement.description
              .split(/\n{2,}/)
              .map((bloc) => bloc.trim())
              .filter(Boolean)
              .map((bloc, index) => (
                <p key={index} className="whitespace-pre-line text-[0.875rem] leading-[1.8] text-encre/70">
                  {bloc}
                </p>
              ))
          ) : (
            <p className="text-[0.8125rem] text-encre/50">La description détaillée n’est pas encore renseignée.</p>
          )}

          {evenement.conditions && (
            <section className="rounded-xl border border-encre/10 bg-surface p-4">
              <h2 className="text-[0.8125rem] font-semibold text-vert">Conditions de participation</h2>
              <p className="mt-1.5 whitespace-pre-line text-[0.75rem] leading-relaxed text-encre/60">
                {evenement.conditions}
              </p>
            </section>
          )}

          <p className="rounded-xl bg-sable-50 px-4 py-3 text-[0.6875rem] leading-relaxed text-encre/50">
            Les horaires et conditions peuvent évoluer. Contactez l’organisateur avant de vous
            déplacer. Les cérémonies non ouvertes au public ne figurent pas dans cet agenda.
          </p>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-encre/10 bg-surface p-4">
            <h2 className="text-[0.75rem] font-semibold text-vert">Informations pratiques</h2>
            <dl className="mt-2 space-y-2 text-[0.6875rem]">
              {[
                ["Date", dateLongue(evenement.start_date)],
                ["Fin", evenement.end_date ? dateLongue(evenement.end_date) : "—"],
                ["Heure", evenement.start_time ? evenement.start_time.slice(0, 5) : "Non précisée"],
                ["Lieu", evenement.location ?? "—"],
                ["Territoire", evenement.territory ?? "—"],
                ["Organisateur", evenement.organizer_name ?? "Non précisé"],
                ["Contact", evenement.contact ?? "Non communiqué"],
              ].map(([label, valeur]) => (
                <div key={label} className="flex justify-between gap-3 border-t border-encre/8 pt-2">
                  <dt className="text-encre/40">{label}</dt>
                  <dd className="text-right font-medium text-encre/70">{valeur}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Link href="/culture#agenda" className="btn btn-ghost w-full !py-2 !text-[0.6875rem]">
            Retour à l’agenda
          </Link>
        </aside>
      </div>
    </div>
  );
}
