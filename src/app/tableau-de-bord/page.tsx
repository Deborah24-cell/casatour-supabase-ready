import type { Metadata } from "next";
import Link from "next/link";
import { RequestsTable } from "@/components/requests-table";
import { Verification } from "@/components/ui";
import { activites } from "@/lib/content";
import { fcfa } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";

export const metadata: Metadata = {
  title: "Espace professionnel",
  description:
    "Tableau de bord professionnel CasaTour : réservations, offres, boutique, messages, avis et revenus.",
};

const stats = [
  { label: "Revenus du mois", valeur: "326 000", unite: "FCFA", note: "+18 % vs octobre" },
  { label: "Demandes en attente", valeur: "2", unite: "", note: "dont 1 expire dans 21 h" },
  { label: "Note moyenne", valeur: "4,9", unite: "/ 5", note: "48 avis vérifiés" },
  { label: "Vues des fiches", valeur: "1 284", unite: "", note: "30 derniers jours" },
];

const revenus = [
  { mois: "Juil.", montant: 145000 },
  { mois: "Août", montant: 188000 },
  { mois: "Sept.", montant: 132000 },
  { mois: "Oct.", montant: 276000 },
  { mois: "Nov.", montant: 326000 },
];
const maxRevenu = Math.max(...revenus.map((r) => r.montant));

const liens = [
  { href: "#demandes", label: "Réservations" },
  { href: "#offres", label: "Mes offres" },
  { href: "#revenus", label: "Revenus" },
  { href: "#messages", label: "Messages" },
  { href: "#avis", label: "Avis" },
  { href: "/pro", label: "Paramètres du profil" },
];

const messages = [
  {
    nom: "Léa Moreau",
    initiales: "LM",
    texte: "Bonjour Awa, est-ce que la sortie est possible avec un enfant de 6 ans ?",
    temps: "Il y a 25 min",
    nonLu: 2,
  },
  {
    nom: "Sofia Almeida",
    initiales: "SA",
    texte: "Merci pour la journée d'hier, c'était magnifique. Je voudrais réserver à nouveau.",
    temps: "Hier",
    nonLu: 0,
  },
  {
    nom: "Campement Le Bolong",
    initiales: "CB",
    texte: "Nous avons deux voyageurs pour la pirogue du 12, possible de coordonner ?",
    temps: "Lundi",
    nonLu: 1,
  },
];

export default async function TableauDeBordPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/tableau-de-bord");
  return (
    <>
      <section className="bg-vert py-10 text-sable">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-sable/50">
            <Link href="/" className="hover:text-sable">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">Espace professionnel</span>
          </nav>
          <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow eyebrow-light">Tableau de bord</p>
              <h1 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
                Bonjour Awa
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-[0.813rem] text-sable/65">
                Guide touristique
                <Verification />
                <span className="text-sable/35">·</span> Ziguinchor
                <span className="text-sable/35">·</span> Compte professionnel
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/guides/awa-diatta" className="btn btn-light !py-2.5 !text-[0.75rem]">
                Voir mon profil public
              </Link>
              <LogoutButton className="btn border border-sable/25 text-sable !py-2.5 !text-[0.75rem] hover:bg-sable/10" />
            </div>
          </div>
        </div>
      </section>

      <div className="container-x mt-8 grid gap-8 lg:grid-cols-[15rem_1fr] lg:items-start">
        <aside className="min-w-0 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-encre/10 bg-surface p-3">
            <nav aria-label="Sections du tableau de bord" className="flex gap-1 overflow-x-auto lg:flex-col">
              {liens.map((lien, index) => (
                <Link
                  key={lien.label}
                  href={lien.href}
                  className={`whitespace-nowrap rounded-lg px-3 py-2 text-[0.75rem] font-semibold transition ${
                    index === 0
                      ? "bg-vert text-sable"
                      : "text-encre/60 hover:bg-sable-100 hover:text-vert"
                  }`}
                >
                  {lien.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="mt-3 rounded-2xl bg-ocre-100 p-4 text-[0.6875rem] leading-relaxed text-encre/60">
            <p className="font-bold text-ocre">Statut vérifié</p>
            <p className="mt-1">
              Vos justificatifs sont validés. La double authentification est requise pour les
              opérations financières sensibles.
            </p>
          </div>
        </aside>

        <div className="min-w-0 space-y-8">
          <p className="rounded-xl border border-dashed border-encre/15 bg-surface/60 px-4 py-2.5 text-[0.6875rem] text-encre/45">
            Démonstration : les données sont fictives et les actions sur cette page restent locales.
          </p>

          <section aria-label="Indicateurs clés" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-encre/10 bg-surface p-4">
                <p className="text-[0.625rem] uppercase tracking-[0.15em] text-encre/40">
                  {stat.label}
                </p>
                <p className="mt-1.5 font-display text-2xl text-vert">
                  {stat.valeur}{" "}
                  <span className="text-[0.6875rem] font-sans font-medium text-encre/40">
                    {stat.unite}
                  </span>
                </p>
                <p className="mt-1 text-[0.625rem] text-encre/40">{stat.note}</p>
              </div>
            ))}
          </section>

          <section id="demandes" className="min-w-0 rounded-2xl border border-encre/10 bg-surface p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-xl text-vert">Demandes de réservation</h2>
                <p className="mt-0.5 text-[0.6875rem] text-encre/45">
                  Acceptez ou refusez ; le client a ensuite 24 h pour payer.
                </p>
              </div>
              <Link href="/aide" className="text-[0.6875rem] font-semibold text-ocre hover:text-vert">
                Règles et délais
              </Link>
            </div>
            <div className="mt-4">
              <RequestsTable />
            </div>
            <p className="mt-3 text-[0.625rem] leading-relaxed text-encre/40">
              Une demande acceptée non payée expire automatiquement. Une annulation par le
              professionnel n&apos;entraîne pas les mêmes pénalités qu&apos;une annulation par le
              client.
            </p>
          </section>

          <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
            <section id="revenus" className="rounded-2xl border border-encre/10 bg-surface p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-xl text-vert">Revenus</h2>
                <span className="text-[0.625rem] text-encre/35">5 derniers mois</span>
              </div>
              <div className="mt-5 flex h-40 items-end gap-3">
                {revenus.map((r) => (
                  <div key={r.mois} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-[0.5625rem] font-semibold text-encre/45">
                      {Math.round(r.montant / 1000)}k
                    </span>
                    <div
                      className={`w-full rounded-t-md ${
                        r.mois === "Nov." ? "bg-ocre" : "bg-vert/20"
                      }`}
                      style={{ height: `${(r.montant / maxRevenu) * 110}px` }}
                    />
                    <span className="text-[0.5625rem] text-encre/40">{r.mois}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[0.625rem] leading-relaxed text-encre/40">
                Montants bruts avant commission, frais du prestataire et taxes. Le détail est
                disponible par transaction.
              </p>
            </section>

            <section className="rounded-2xl border border-encre/10 bg-surface p-5">
              <h2 className="font-display text-xl text-vert">Répartition d&apos;une prestation</h2>
              <p className="mt-0.5 text-[0.625rem] text-encre/40">
                Exemple pour une réservation de 50 000 FCFA
              </p>
              <dl className="mt-4 space-y-2.5 text-[0.75rem]">
                {[
                  ["Prestation", "50 000 FCFA", "text-encre/65"],
                  ["Frais prestataire (2,5 %)", "− 1 250 FCFA", "text-encre/50"],
                  ["Commission CasaTour (12 %)", "− 6 000 FCFA", "text-encre/50"],
                  ["Taxes applicables", "selon la transaction", "text-encre/50"],
                ].map(([label, valeur, classe]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className={classe}>{label}</dt>
                    <dd className={classe}>{valeur}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 border-t border-encre/10 pt-2.5 font-bold text-vert">
                  <dt>Net estimé</dt>
                  <dd>42 750 FCFA</dd>
                </div>
              </dl>
              <p className="mt-3 rounded-lg bg-sable-100 px-3 py-2 text-[0.625rem] leading-relaxed text-encre/45">
                Taux indicatifs de démonstration, non contractuels. Les taux réels sont
                configurables par catégorie, avec un préavis proposé de 30 jours.
              </p>
            </section>
          </div>

          <section id="offres" className="rounded-2xl border border-encre/10 bg-surface p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-xl text-vert">Mes offres publiées</h2>
                <p className="mt-0.5 text-[0.6875rem] text-encre/45">3 activités en ligne</p>
              </div>
              <Link href="/pro" className="btn btn-ghost !py-2 !text-[0.6875rem]">
                + Nouvelle offre
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-encre/8">
              {activites.slice(0, 3).map((activite) => (
                <li key={activite.slug} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-[0.8125rem] font-semibold text-vert">{activite.nom}</p>
                    <p className="mt-0.5 text-[0.625rem] text-encre/45">
                      {activite.categorie} · {activite.duree} · {activite.groupe}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-sauge px-2 py-0.5 text-[0.5625rem] font-bold uppercase tracking-wider text-vert-600">
                      Publiée
                    </span>
                    <span className="text-[0.75rem] font-semibold text-vert">
                      {fcfa(activite.prix)}
                    </span>
                    <Link
                      href={`/reservation?offre=${activite.slug}`}
                      className="text-[0.625rem] font-semibold text-ocre hover:text-vert"
                    >
                      Modifier
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-5 xl:grid-cols-2">
            <section id="messages" className="rounded-2xl border border-encre/10 bg-surface p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-xl text-vert">Messages</h2>
                <span className="rounded-full bg-ocre-100 px-2 py-0.5 text-[0.5625rem] font-bold text-ocre">
                  3 non lus
                </span>
              </div>
              <ul className="mt-3 divide-y divide-encre/8">
                {messages.map((message) => (
                  <li key={message.nom} className="flex items-start gap-2.5 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sable-100 font-display text-[0.5625rem] font-semibold text-vert">
                      {message.initiales}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-[0.75rem] font-semibold text-vert">
                          {message.nom}
                        </p>
                        <span className="shrink-0 text-[0.5625rem] text-encre/35">
                          {message.temps}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-[0.6875rem] text-encre/50">
                        {message.texte}
                      </p>
                    </div>
                    {message.nonLu > 0 && (
                      <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-ocre text-[0.5rem] font-bold text-white">
                        {message.nonLu}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[0.625rem] text-encre/35">
                Messagerie de démonstration · l&apos;envoi sera activé avec l&apos;API.
              </p>
            </section>

            <section id="avis" className="rounded-2xl border border-encre/10 bg-surface p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-xl text-vert">Derniers avis</h2>
                <span className="text-[0.6875rem] font-semibold text-vert">4,9 / 5</span>
              </div>
              <div className="mt-3 space-y-3">
                {[
                  {
                    nom: "Léa M.",
                    texte: "Awa connaît chaque chenal. Une journée inoubliable, très bien organisée.",
                    note: 5,
                  },
                  {
                    nom: "Jonas H.",
                    texte: "Explications claires, rythme adapté, et beaucoup de respect pour les villages.",
                    note: 5,
                  },
                  {
                    nom: "Sofia A.",
                    texte: "Très belle demi-journée, même si le départ a été décalé pour la marée.",
                    note: 4,
                  },
                ].map((avis) => (
                  <div key={avis.nom} className="rounded-xl bg-sable-50 p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[0.75rem] font-semibold text-vert">{avis.nom}</p>
                      <span className="text-[0.625rem] text-ocre">{"★".repeat(avis.note)}</span>
                    </div>
                    <p className="mt-1 text-[0.6875rem] leading-relaxed text-encre/55">
                      {avis.texte}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
