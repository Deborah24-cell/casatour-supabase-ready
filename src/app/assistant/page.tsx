import type { Metadata } from "next";
import Link from "next/link";
import { AssistantChat } from "@/components/assistant-chat";
import { activites } from "@/lib/content";
import { destinations, produits } from "@/lib/data";

export const metadata: Metadata = {
  title: "Assistant touristique",
  description:
    "Un assistant IA pour répondre à vos questions sur la Casamance et vous aider à préparer un séjour : destinations, guides, hébergements, artisanat et réservation.",
};

export default function AssistantPage() {
  return (
    <>
      <section className="bg-marine py-14 text-sable sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-sable/50">
            <Link href="/" className="hover:text-sable">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">Assistant</span>
          </nav>
          <div className="mt-5 max-w-2xl">
            <p className="eyebrow eyebrow-light">Assistant touristique</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Une question, un séjour à préparer
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-sable/70 sm:text-[0.9375rem]">
              Posez n&apos;importe quelle question : la Casamance, un village, une saison, un plat,
              ou un sujet plus général. L&apos;assistant répond dans votre langue et vous oriente
              vers les fiches du site pour préparer votre séjour.
            </p>
          </div>
        </div>
      </section>

      <div className="container-x mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <AssistantChat hauteur="h-[34rem]" />

        <aside className="space-y-4">
          <div className="card p-5">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-encre/40">
              Ce qu&apos;il peut faire
            </p>
            <ul className="mt-3 space-y-2.5 text-[0.8125rem] leading-relaxed text-encre/65">
              {[
                "Répondre à des questions générales ou pratiques",
                "Présenter une destination et sa saison",
                "Proposer des activités et des circuits",
                "Aider à choisir un guide ou un hébergement",
                "Expliquer la réservation, le paiement et les délais",
                "Orienter vers la boutique artisanale",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ocre" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-ocre-100 p-5">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-ocre">
              Ses limites
            </p>
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-encre/65">
              Aucune disponibilité, aucun prix et aucune confirmation ne sont inventés. Il ne
              remplace pas un guide sur le terrain, ni le service client, ni les juridictions
              compétentes en cas de litige.
            </p>
            <p className="mt-3 rounded-lg bg-surface/60 px-3 py-2 text-[0.6875rem] leading-relaxed text-encre/50">
              Les réponses sont générées par un modèle d&apos;IA. Vérifiez les informations
              pratiques importantes auprès du professionnel ou du centre d&apos;aide.
            </p>
          </div>

          <div className="card p-5">
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-encre/40">
              Repères disponibles
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                [destinations.length, "destinations"],
                [activites.length, "activités"],
                [produits.length, "produits"],
              ].map(([valeur, label]) => (
                <div key={String(label)} className="rounded-xl bg-sable-100 px-2 py-3">
                  <p className="font-display text-lg text-vert">{valeur}</p>
                  <p className="mt-0.5 text-[0.5625rem] uppercase tracking-wider text-encre/40">
                    {label}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/destinations" className="btn btn-ghost !px-3 !py-2 !text-[0.6875rem]">
                Destinations
              </Link>
              <Link href="/guides" className="btn btn-ghost !px-3 !py-2 !text-[0.6875rem]">
                Guides
              </Link>
              <Link href="/boutique" className="btn btn-ghost !px-3 !py-2 !text-[0.6875rem]">
                Boutique
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <section className="container-x mt-14">
        <div className="rounded-3xl border border-encre/10 bg-surface p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">Langues</p>
              <h2 className="mt-2 font-display text-2xl text-vert">
                Français, anglais, wolof et espagnol
              </h2>
              <p className="mt-2 text-[0.8125rem] leading-relaxed text-encre/60">
                Changez de langue depuis l&apos;en-tête ou le pied de page. L&apos;assistant répond
                dans la langue de votre question ; les tarifs et conditions restent indicatifs et
                doivent être confirmés par le professionnel.
              </p>
            </div>
            <div className="flex gap-2 text-[0.6875rem] font-semibold text-vert">
              {["FR", "EN", "WO", "ES"].map((langue, index) => (
                <span
                  key={langue}
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    index === 0 ? "bg-marine text-sable" : "bg-sable-100 text-encre/50"
                  }`}
                >
                  {langue}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
