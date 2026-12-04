import type { Metadata } from "next";
import Link from "next/link";
import { creditsPhotos, pageCommons } from "@/lib/photo-credits";

export const metadata: Metadata = {
  title: "Informations légales",
  description:
    "Conditions générales, politique de confidentialité et informations légales de la plateforme KasaConnect.",
};

const sommaire = [
  { id: "editeur", label: "Éditeur et hébergement" },
  { id: "conditions", label: "Conditions d'utilisation" },
  { id: "reservations", label: "Réservations et annulations" },
  { id: "donnees", label: "Données personnelles" },
  { id: "droits", label: "Vos droits" },
  { id: "propriete", label: "Propriété intellectuelle" },
  { id: "photos", label: "Crédits photographiques" },
];

const sections = [
  {
    id: "editeur",
    titre: "Éditeur et hébergement",
    contenu: [
      "KasaConnect est une plateforme numérique de promotion touristique et commerciale de la Casamance, éditée au Sénégal. Les coordonnées complètes de l'éditeur, le numéro d'immatriculation et les informations d'hébergement seront renseignés lors de la constitution définitive de la structure.",
      "Ce document est une version de démonstration destinée à la conception du produit. Il devra être vérifié et complété par un conseil juridique avant toute ouverture commerciale, notamment pour les conditions générales de vente, les contrats professionnels et les obligations fiscales.",
    ],
  },
  {
    id: "conditions",
    titre: "Conditions d'utilisation",
    contenu: [
      "L'accès à KasaConnect suppose la création d'un compte pour les fonctionnalités de réservation, de commande, de publication et de messagerie. L'utilisateur s'engage à fournir des informations exactes et à ne pas usurper l'identité d'un tiers.",
      "Les contenus publiés doivent respecter les droits des personnes représentées, le droit d'auteur et les règles de la communauté. Les contenus illicites, trompeurs ou contraires aux droits de tiers peuvent être retirés après signalement et examen.",
      "Les statuts professionnels sont soumis à validation. Un compte peut cumuler plusieurs statuts, chacun examiné séparément. La validation peut être retirée en cas de manquement grave, après procédure contradictoire.",
    ],
  },
  {
    id: "reservations",
    titre: "Réservations, commandes et annulations",
    contenu: [
      "Une demande de réservation ne constitue pas une confirmation. Le professionnel accepte ou refuse la demande ; en cas d'acceptation, le paiement doit intervenir dans les 24 heures, faute de quoi la demande expire sans prélèvement.",
      "Les conditions d'annulation applicables sont présentées avant le paiement et conservées pour la transaction concernée. L'annulation par un professionnel n'entraîne pas automatiquement les mêmes pénalités qu'une annulation par le client.",
      "Pour l'artisanat, la commande immédiate est confirmée après vérification du paiement. La commande sur demande doit être acceptée par l'artisan avant paiement. La remise à un transitaire est enregistrée comme preuve de remise, et non comme preuve de livraison finale.",
      "Les remboursements peuvent être totaux ou partiels selon les règles applicables et les possibilités du prestataire de paiement. Le délai cible de traitement administratif est de cinq jours ouvrables après réception d'un dossier complet.",
    ],
  },
  {
    id: "donnees",
    titre: "Données personnelles",
    contenu: [
      "La conception de KasaConnect tient compte de la loi sénégalaise n° 2008-12 du 25 janvier 2008 relative à la protection des données à caractère personnel, ainsi que des obligations relevant de la Commission des Données Personnelles (CDP).",
      "Les données collectées couvrent l'identification du compte, les coordonnées, les contenus publiés, les réservations, commandes et transactions, les messages, les justificatifs professionnels et les journaux de sécurité. Chaque traitement est associé à une finalité déterminée.",
      "Les coordonnées personnelles et les justificatifs professionnels sont protégés par défaut. Les consentements relatifs à la géolocalisation, à la personnalisation, aux recommandations et aux communications commerciales sont distincts. Le refus d'un traitement facultatif ne bloque pas les fonctionnalités essentielles.",
      "Les données de facturation, de transaction ou de litige peuvent être conservées lorsque la loi l'exige, y compris après la suppression du compte. Les sauvegardes et les prestataires externes sont pris en compte dans les procédures de suppression.",
    ],
  },
  {
    id: "droits",
    titre: "Vos droits",
    contenu: [
      "Vous pouvez consulter, corriger et télécharger vos données dans un format structuré, gérer vos consentements et demander la suppression de votre compte depuis votre espace confidentialité. Une réponse est apportée dans les délais prévus par la réglementation applicable.",
      "En cas de difficulté, vous pouvez contacter l'équipe KasaConnect depuis le centre d'aide. Vous conservez la possibilité de saisir la Commission des Données Personnelles compétente.",
    ],
  },
  {
    id: "propriete",
    titre: "Propriété intellectuelle",
    contenu: [
      "Les contenus publiés par les utilisateurs restent leur propriété. En publiant sur KasaConnect, l'utilisateur accorde à la plateforme une licence non exclusive d'affichage et de diffusion, limitée aux fonctionnalités du service et aux paramètres de visibilité choisis.",
      "Les photographies et vidéos doivent être publiées avec l'accord des personnes représentées et le respect du droit à l'image. Les contenus ajoutés à un album collaboratif restent soumis aux droits de leurs auteurs.",
      "Les marques, textes et éléments graphiques propres à KasaConnect ne peuvent être reproduits sans autorisation. Les contributions des guides et des artisans sont créditées sur les fiches correspondantes.",
    ],
  },
];

export default function LegalPage() {
  return (
    <>
      <section className="bg-sable-100 py-12">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-encre/45">
            <Link href="/" className="hover:text-vert">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-encre/70">Informations légales</span>
          </nav>
          <div className="mt-5 max-w-2xl">
            <p className="eyebrow">Cadre juridique</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight text-vert sm:text-5xl">
              Informations légales
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-encre/60">
              Conditions d&apos;utilisation, réservations, protection des données et propriété
              intellectuelle. Version de travail, à valider juridiquement avant lancement.
            </p>
          </div>
          <p className="mt-5 max-w-2xl rounded-xl border border-ocre/20 bg-ocre-100 px-4 py-3 text-[0.75rem] leading-relaxed text-encre/60">
            Ce texte est un document de conception. Il ne constitue pas un avis juridique et devra
            être relu par un professionnel du droit avant toute exploitation commerciale.
          </p>
        </div>
      </section>

      <div className="container-x mt-8 grid gap-8 lg:grid-cols-[15rem_1fr] lg:items-start">
        <nav
          aria-label="Sommaire"
          className="rounded-2xl border border-encre/10 bg-surface p-4 lg:sticky lg:top-24"
        >
          <p className="text-[0.625rem] font-bold uppercase tracking-[0.16em] text-encre/40">
            Sommaire
          </p>
          <ul className="mt-3 space-y-1.5">
            {sommaire.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="block rounded-lg px-2 py-1.5 text-[0.75rem] text-encre/60 transition hover:bg-sable-100 hover:text-vert"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <Link
            href="/aide"
            className="mt-4 block rounded-lg bg-sauge px-3 py-2.5 text-[0.6875rem] font-semibold text-vert-600"
          >
            Une question ? Centre d&apos;aide →
          </Link>
        </nav>

        <div className="max-w-3xl space-y-8">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-28">
              <h2 className="font-display text-2xl text-vert">{section.titre}</h2>
              <div className="mt-3 space-y-3">
                {section.contenu.map((paragraphe, index) => (
                  <p key={index} className="text-[0.875rem] leading-[1.75] text-encre/65">
                    {paragraphe}
                  </p>
                ))}
              </div>
            </section>
          ))}

          <section id="photos" className="scroll-mt-28">
            <h2 className="font-display text-2xl text-vert">Crédits photographiques</h2>
            <p className="mt-3 text-[0.875rem] leading-[1.75] text-encre/65">
              Les photographies du site proviennent de Wikimedia Commons et sont utilisées sous
              licence libre, avec l&apos;accord de leurs auteurs. Elles ont été recadrées, leur
              luminosité a parfois été ajustée et elles ont été compressées pour l&apos;affichage. Les visuels de produits sont illustratifs : les
              pièces réellement proposées par les artisans peuvent différer.
            </p>
            <ul className="mt-4 divide-y divide-encre/8 rounded-2xl border border-encre/10 bg-surface px-4">
              {creditsPhotos.map((photo) => (
                <li
                  key={photo.fichier}
                  className="flex flex-col gap-0.5 py-2.5 text-[0.75rem] sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <span className="text-encre/65">
                    <a
                      href={pageCommons(photo.titre)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-vert underline decoration-vert/25 underline-offset-2 hover:decoration-vert"
                    >
                      {photo.titre.replace(/\.(jpg|jpeg|png)$/i, "")}
                    </a>{" "}
                    — {photo.auteur}
                  </span>
                  <span className="shrink-0 text-[0.6875rem] text-encre/45">
                    {photo.licenceUrl ? (
                      <a
                        href={photo.licenceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-vert"
                      >
                        {photo.licence}
                      </a>
                    ) : (
                      photo.licence
                    )}
                    {" · "}
                    {photo.fichier}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl bg-sauge p-5 text-[0.8125rem] leading-relaxed text-vert-600">
            <p className="font-bold text-vert">Contact</p>
            <p className="mt-1.5">
              Pour toute question relative à ces conditions ou à vos données : formulaire du centre
              d&apos;aide, objet « Compte et sécurité » ou « Confidentialité ».
            </p>
            <Link
              href="/aide"
              className="mt-3 inline-block font-semibold text-vert underline underline-offset-2"
            >
              Écrire à l&apos;équipe
            </Link>
          </section>
        </div>
      </div>
    </>
  );
}
