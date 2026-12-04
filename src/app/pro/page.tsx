import type { Metadata } from "next";
import Link from "next/link";
import { ProForm } from "@/components/pro-form";

export const metadata: Metadata = {
  title: "Devenir professionnel",
  description:
    "Guides, hébergements et artisans de Casamance : demandez un statut vérifié, présentez vos offres et gérez réservations et commandes.",
};

const metiers = [
  {
    titre: "Guide touristique",
    texte:
      "Compétences, langues, expériences, circuits et tarifs. Vous gérez vos demandes et vos disponibilités.",
    avantages: ["Profil vérifié", "Offres et circuits", "Tableau de bord", "Avis"],
  },
  {
    titre: "Établissement touristique",
    texte:
      "Une fiche complète avec photos, services, équipements, tarifs et disponibilités, reliée aux réservations.",
    avantages: ["Fiche établissement", "Disponibilités", "Réservations", "Promotions"],
  },
  {
    titre: "Artisan",
    texte:
      "Une boutique professionnelle : produits, stocks, commandes immédiates ou sur demande, livraison et suivi.",
    avantages: ["Boutique en ligne", "Gestion des stocks", "Commandes", "Expédition"],
  },
];

export default function ProPage() {
  return (
    <>
      <section className="bg-marine py-14 text-sable sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-sable/50">
            <Link href="/" className="hover:text-sable">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">Devenir professionnel</span>
          </nav>
          <div className="mt-5 max-w-2xl">
            <p className="eyebrow eyebrow-light">Professionnels</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Votre activité mérite d&apos;être trouvée
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-sable/70 sm:text-[0.9375rem]">
              KasaConnect réunit les voyageurs qui cherchent une Casamance authentique et les
              professionnels qui la font vivre. Un statut vérifié, des demandes qualifiées et des
              outils simples pour gérer vos réservations et vos ventes.
            </p>
          </div>
        </div>
      </section>

      <div className="container-x mt-8 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div>
          <div className="grid gap-4 sm:grid-cols-3">
            {metiers.map((metier) => (
              <article key={metier.titre} className="rounded-2xl border border-encre/10 bg-surface p-5">
                <h2 className="font-display text-lg leading-tight text-vert">{metier.titre}</h2>
                <p className="mt-2 text-[0.75rem] leading-relaxed text-encre/55">{metier.texte}</p>
                <ul className="mt-3 space-y-1.5 text-[0.6875rem] text-encre/50">
                  {metier.avantages.map((avantage) => (
                    <li key={avantage} className="flex items-center gap-1.5">
                      <span className="h-1 w-1 rounded-full bg-ocre" />
                      {avantage}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <section className="mt-10">
            <h2 className="font-display text-2xl text-vert">Comment ça se passe</h2>
            <ol className="mt-4 space-y-4">
              {[
                {
                  titre: "Vous déposez une demande",
                  texte:
                    "Choisissez votre métier et transmettez vos informations et justificatifs. Un compte peut cumuler plusieurs statuts, chacun examiné séparément.",
                },
                {
                  titre: "L'administration vérifie",
                  texte:
                    "Votre dossier est examiné. Elle peut accepter, refuser ou demander un complément. Les pièces restent privées et ne sont jamais affichées publiquement.",
                },
                {
                  titre: "Vous publiez vos offres",
                  texte:
                    "Fiche, photos, tarifs, conditions et disponibilités. Vous recevez ensuite les demandes, que vous acceptez ou refusez depuis votre tableau de bord.",
                },
                {
                  titre: "Vous êtes payé",
                  texte:
                    "Le client paie après votre acceptation, dans les 24 h. Le récapitulatif distingue la prestation, les frais du prestataire, les taxes et la commission KasaConnect.",
                },
              ].map((etape, index) => (
                <li key={etape.titre} className="flex gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ocre-100 font-display text-[0.6875rem] font-semibold text-ocre">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-[0.875rem] font-semibold text-vert">{etape.titre}</h3>
                    <p className="mt-1 text-[0.8125rem] leading-relaxed text-encre/60">
                      {etape.texte}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-10 grid gap-3 sm:grid-cols-2">
            {[
              ["Commission claire", "Un taux par catégorie, affiché sur chaque transaction."],
              ["Vous gardez la main", "Vous fixez tarifs, conditions et disponibilités."],
              ["Paiement sécurisé", "Vérifié côté serveur, jamais sur la seule réponse du navigateur."],
              ["Visibilité locale", "Une place pour les petits professionnels et les nouveaux créateurs."],
            ].map(([titre, texte]) => (
              <div key={titre} className="rounded-xl bg-sauge p-4">
                <p className="text-[0.8125rem] font-semibold text-vert">{titre}</p>
                <p className="mt-1 text-[0.75rem] leading-relaxed text-vert-600">{texte}</p>
              </div>
            ))}
          </section>
        </div>

        <aside className="rounded-3xl border border-encre/10 bg-surface p-5 shadow-sm sm:p-7 lg:sticky lg:top-24">
          <p className="eyebrow">Demande de statut</p>
          <h2 className="mt-2 font-display text-2xl leading-tight text-vert">
            Rejoindre KasaConnect
          </h2>
          <p className="mt-2 text-[0.75rem] leading-relaxed text-encre/55">
            Quelques informations suffisent pour ouvrir le dossier. Les justificatifs seront ajoutés
            à l&apos;étape suivante.
          </p>
          <div className="mt-5">
            <ProForm />
          </div>
        </aside>
      </div>

      <section className="container-x mt-12">
        <div className="grid gap-4 rounded-3xl border border-encre/10 bg-sauge p-5 sm:grid-cols-3 sm:p-6">
          <div>
            <p className="eyebrow">Avant tout</p>
            <h2 className="mt-1.5 font-display text-lg leading-tight text-vert">
              Un compte voyageur d&apos;abord
            </h2>
            <p className="mt-1.5 text-[0.75rem] leading-relaxed text-vert-600">
              L&apos;inscription ouvre toujours un compte voyageur. La demande de statut
              professionnel est facultative : elle ne conditionne ni la réservation, ni la boutique,
              ni la communauté.
            </p>
          </div>
          <div>
            <p className="eyebrow">Un dossier par métier</p>
            <h2 className="mt-1.5 font-display text-lg leading-tight text-vert">
              Guide, établissement ou artisan
            </h2>
            <p className="mt-1.5 text-[0.75rem] leading-relaxed text-vert-600">
              Trois statuts possibles, examinés séparément. Un même compte peut en cumuler
              plusieurs : artisan et guide, par exemple. Un refus ne ferme pas votre compte.
            </p>
          </div>
          <div>
            <p className="eyebrow">Validation</p>
            <h2 className="mt-1.5 font-display text-lg leading-tight text-vert">
              Décision de l&apos;administration
            </h2>
            <p className="mt-1.5 text-[0.75rem] leading-relaxed text-vert-600">
              Aucun statut n&apos;est accordé automatiquement. L&apos;administration principale valide,
              refuse ou demande un complément, puis journalise sa décision.{" "}
              <Link href="/comptes" className="font-semibold text-ocre hover:text-vert">
                Voir les types de compte
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="container-x mt-12">
        <div className="rounded-3xl bg-ocre-100 p-6 sm:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="eyebrow">Questions fréquentes</p>
              <h2 className="mt-2 font-display text-2xl text-vert">
                Commission, paiement, obligations : tout est écrit
              </h2>
              <p className="mt-1.5 max-w-2xl text-[0.8125rem] leading-relaxed text-encre/60">
                Consultez les réponses détaillées dans le centre d&apos;aide, ou écrivez à
                l&apos;équipe si votre situation est particulière.
              </p>
            </div>
            <Link href="/aide?cat=Professionnels" className="btn btn-primary shrink-0">
              Centre d&apos;aide
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
