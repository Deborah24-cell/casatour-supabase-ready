import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contacter KasaConnect : réservation, compte, statut professionnel, partenariat ou signalement de contenu.",
};

const motifs = [
  {
    titre: "Réservation ou commande",
    texte: "Une demande en attente, un paiement, une annulation à organiser avec le professionnel.",
    href: "/reservation",
    lien: "Voir mes réservations",
  },
  {
    titre: "Centre d'aide",
    texte: "Les réponses aux questions les plus fréquentes, catégorie par catégorie.",
    href: "/aide",
    lien: "Ouvrir l'aide",
  },
  {
    titre: "Devenir professionnel",
    texte: "Guide, hébergement ou artisan : rejoindre la plateforme et se faire vérifier.",
    href: "/pro",
    lien: "Devenir pro",
  },
  {
    titre: "Signaler un contenu",
    texte: "Un avis, une photo ou un compte qui ne respecte pas les règles de la communauté.",
    href: "/legal",
    lien: "Voir les règles",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="border-b border-encre/8 bg-sable-100 py-14 sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-encre/45">
            <Link href="/" className="hover:text-vert">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-encre/70">Contact</span>
          </nav>
          <div className="mt-5 max-w-2xl">
            <p className="eyebrow">Contact</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-vert sm:text-5xl">
              Écrire à KasaConnect
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-encre/60 sm:text-[0.9375rem]">
              Une question sur une réservation, un compte professionnel ou un contenu publié ?
              Choisissez le motif le plus proche : votre demande est orientée vers la bonne équipe.
            </p>
          </div>
        </div>
      </section>

      <div className="container-x mt-8 mb-4 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div className="rounded-3xl border border-encre/10 bg-surface p-5 shadow-sm sm:p-7">
          <h2 className="font-display text-xl text-vert">Formulaire de contact</h2>
          <p className="mt-1.5 text-[0.75rem] text-encre/50">
            Réponse visée sous cinq jours ouvrables pour un dossier complet.
          </p>
          <div className="mt-5">
            <ContactForm />
          </div>
        </div>

        <div className="space-y-4">
          {motifs.map((motif) => (
            <div key={motif.titre} className="rounded-2xl border border-encre/10 bg-surface p-5">
              <p className="text-[0.8125rem] font-semibold text-vert">{motif.titre}</p>
              <p className="mt-1.5 text-[0.75rem] leading-relaxed text-encre/55">{motif.texte}</p>
              <Link
                href={motif.href}
                className="mt-3 inline-flex items-center gap-1.5 text-[0.75rem] font-semibold text-ocre transition hover:gap-2.5"
              >
                {motif.lien}
              </Link>
            </div>
          ))}

          <div className="rounded-2xl bg-sauge p-5 text-[0.75rem] leading-relaxed text-vert-600">
            <p className="font-bold text-vert">Coordonnées de l&apos;éditeur</p>
            <p className="mt-2">
              Les coordonnées postales, le numéro d&apos;immatriculation et l&apos;hébergement du
              site seront publiés lors de la constitution définitive de la structure. En attendant,
              le formulaire reste le canal unique.
            </p>
            <Link href="/legal" className="mt-2 inline-block font-semibold underline underline-offset-2">
              Informations légales
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
