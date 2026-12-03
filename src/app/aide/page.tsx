import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { faq } from "@/lib/content";

export const metadata: Metadata = {
  title: "Centre d'aide",
  description:
    "FAQ, guides d'utilisation et contact : réservations, paiement, compte, statut professionnel, livraison et litiges.",
};

export default async function AidePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const { q = "", cat = "" } = await searchParams;
  const recherche = q.trim().toLowerCase();

  const sections = faq
    .filter((section) => !cat || section.categorie === cat)
    .map((section) => ({
      ...section,
      questions: section.questions.filter(
        (item) =>
          !recherche ||
          `${item.q} ${item.r} ${section.categorie}`.toLowerCase().includes(recherche),
      ),
    }))
    .filter((section) => section.questions.length > 0);

  const total = sections.reduce((n, section) => n + section.questions.length, 0);

  return (
    <>
      <section className="bg-marine py-14 text-sable sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-sable/50">
            <Link href="/" className="hover:text-sable">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">Aide</span>
          </nav>
          <div className="mt-5 max-w-2xl">
            <p className="eyebrow eyebrow-light">Centre d&apos;aide</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Comment pouvons-nous vous aider ?
            </h1>
            <form method="get" className="mt-6 flex gap-2" role="search">
              <label htmlFor="recherche-aide" className="sr-only">
                Rechercher dans l&apos;aide
              </label>
              <input
                id="recherche-aide"
                name="q"
                defaultValue={q}
                placeholder="Réservation, paiement, livraison…"
                className="w-full rounded-full border border-sable/20 bg-sable/10 px-4 py-3 text-sm text-sable outline-none placeholder:text-sable/40 focus:border-ocre-400"
              />
              <button type="submit" className="btn btn-ocre shrink-0">
                Rechercher
              </button>
            </form>
          </div>
        </div>
      </section>

      <div className="container-x mt-8 grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
        <div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/aide"
              className={`rounded-full border px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                !cat
                  ? "border-vert bg-marine text-sable"
                  : "border-encre/12 text-encre/60 hover:border-vert/40 hover:text-vert"
              }`}
            >
              Toutes les questions
            </Link>
            {faq.map((section) => (
              <Link
                key={section.categorie}
                href={`/aide?cat=${encodeURIComponent(section.categorie)}`}
                className={`rounded-full border px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                  cat === section.categorie
                    ? "border-vert bg-marine text-sable"
                    : "border-encre/12 text-encre/60 hover:border-vert/40 hover:text-vert"
                }`}
              >
                {section.categorie}
              </Link>
            ))}
          </div>

          <p className="mt-4 text-[0.6875rem] text-encre/40">
            {total} {total > 1 ? "réponses" : "réponse"}
            {recherche && <> pour « {q} »</>}
            {cat && <> · {cat}</>}
          </p>

          {sections.length > 0 ? (
            <div className="mt-5 space-y-6">
              {sections.map((section) => (
                <section key={section.categorie}>
                  <h2 className="font-display text-xl text-vert">{section.categorie}</h2>
                  <div className="mt-3 divide-y divide-encre/8 overflow-hidden rounded-2xl border border-encre/10 bg-surface">
                    {section.questions.map((item) => (
                      <details key={item.q} className="group px-5">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[0.875rem] font-semibold text-vert marker:hidden">
                          {item.q}
                          <span className="shrink-0 text-encre/30 transition group-open:rotate-45">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                          </span>
                        </summary>
                        <p className="pb-4 text-[0.8125rem] leading-relaxed text-encre/65">
                          {item.r}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-encre/15 px-6 py-12 text-center">
              <p className="font-display text-xl text-vert">Aucune réponse pour cette recherche</p>
              <p className="mx-auto mt-2 max-w-sm text-[0.8125rem] leading-relaxed text-encre/55">
                Posez votre question ci-dessous : un formulaire est disponible hors des horaires
                d&apos;assistance.
              </p>
              <Link href="/aide" className="btn btn-primary mt-5">
                Voir toutes les questions
              </Link>
            </div>
          )}

          <section className="mt-10 rounded-2xl border border-encre/10 bg-surface p-5">
            <h2 className="font-display text-xl text-vert">Écrire à l&apos;équipe</h2>
            <p className="mt-1 text-[0.8125rem] leading-relaxed text-encre/55">
              Dans la version connectée, chaque demande reçoit un numéro de suivi et une réponse
              par e-mail. Les dossiers complets sont traités sous cinq jours ouvrables.
            </p>
            <div className="mt-4">
              <ContactForm />
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-sauge p-5 text-[0.75rem] leading-relaxed text-vert-600">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-vert/60">
              Assistance humaine
            </p>
            <p className="mt-2 font-display text-lg text-vert">Lundi – samedi</p>
            <p className="mt-1">9 h – 18 h (GMT)</p>
            <p className="mt-2 text-[0.6875rem]">
              En dehors de ces horaires, le formulaire reste disponible et votre demande est
              enregistrée pour le prochain créneau.
            </p>
          </div>

          <div className="card p-5">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-encre/40">
              Accès rapides
            </p>
            <ul className="mt-3 space-y-2 text-[0.75rem]">
              {[
                ["Mes réservations", "/tableau-de-bord"],
                ["Suivre une commande", "/boutique"],
                ["Assistant touristique", "/assistant"],
                ["Signaler un contenu", "/communaute"],
                ["Confidentialité", "/legal"],
              ].map(([label, href]) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="flex items-center justify-between gap-2 text-encre/60 transition hover:text-vert"
                  >
                    {label}
                    <span className="text-encre/25">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-encre/10 bg-surface p-5 text-[0.6875rem] leading-relaxed text-encre/45">
            <p className="font-bold text-vert">Urgence ou fraude présumée</p>
            <p className="mt-1.5">
              Signalez immédiatement un paiement hors plateforme ou un compte suspect. Une
              intervention rapide peut être déclenchée en cas de risque financier important ou de
              disparition de preuves.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
