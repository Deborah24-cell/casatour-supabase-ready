import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";
import {
  espacePourProfil,
  espaceProDisponible,
  normaliserRole,
  ordreStatutsPro,
  roles,
  statutProDepuisMetier,
  statutsPro,
  statutsProActifs,
} from "@/lib/roles";
import {
  EspaceBadge,
  EspaceConsole,
  EspacePanel,
  EspaceStats,
} from "@/components/espace-console";
import { PrestataireDemandes } from "@/components/prestataire-demandes";
import { PrestataireCommandes } from "@/components/prestataire-commandes";

export const metadata: Metadata = {
  title: "Espace professionnel",
  description:
    "Votre espace professionnel KasaConnect : candidature, statut du dossier et informations du compte.",
};

type Statut = "en_attente" | "acceptee" | "refusee" | "complement";

type Candidature = {
  id: string;
  metier: string;
  nom: string;
  ville: string;
  experience: string;
  statut: Statut;
  created_at: string;
};

type Profil = {
  prenom: string | null;
  nom: string | null;
  telephone: string | null;
  role: string | null;
  metier: "guide" | "hebergement" | "artisan" | null;
  created_at: string | null;
};

const statuts: Record<Statut, { label: string; classe: string }> = {
  en_attente: { label: "En attente", classe: "bg-ocre-100 text-ocre" },
  acceptee: { label: "Acceptée", classe: "bg-marine text-sable" },
  refusee: { label: "Refusée", classe: "bg-encre/8 text-encre/50" },
  complement: { label: "Complément demandé", classe: "bg-sauge text-vert-600" },
};

function dateLisible(valeur: string | null | undefined) {
  if (!valeur) return "—";
  const date = new Date(valeur.length === 10 ? `${valeur}T12:00:00` : valeur);
  if (Number.isNaN(date.getTime())) return valeur;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function EspaceProfessionnelPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion?redirect=/espace/professionnel");

  const [{ data: profil, error: erreurProfil }, { data: candidatures, error: erreurCandidatures }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("prenom, nom, telephone, role, metier, created_at")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("professional_applications")
        .select("id, metier, nom, ville, experience, statut, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

  const monProfil = profil as Profil | null;
  const role = normaliserRole(monProfil?.role);
  const dossiers = (candidatures ?? []) as Candidature[];
  const statutsValides = statutsProActifs(monProfil, dossiers);
  // Un candidat encore « voyageur » doit pouvoir suivre l’examen de son dossier.
  const candidatEnAttente = role === "voyageur" && dossiers.length > 0;
  // Un administrateur principal conserve son espace pro dès qu'il a un statut validé.
  if (!espaceProDisponible(monProfil, dossiers) && !candidatEnAttente) {
    redirect(espacePourProfil(monProfil, dossiers, { versEspacePro: true }));
  }
  const prenom = monProfil?.prenom?.trim() || user.email?.split("@")[0] || "professionnel";
  const nomComplet =
    [monProfil?.prenom, monProfil?.nom].filter(Boolean).join(" ") ||
    user.email ||
    "Compte professionnel";
  const initiales = nomComplet
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0]?.toUpperCase())
    .join("");
  const metier = monProfil?.metier;
  const libelleMetier =
    statutsValides.length === 0
      ? "Candidat professionnel"
      : statutsValides.length > 1
        ? "Statuts multiples"
        : statutsPro[statutsValides[0]].label;
  const titreDemandes =
    statutsValides.length === 1 && statutsValides[0] === "guide"
      ? "Demandes de visites guidées"
      : statutsValides.length === 1 && statutsValides[0] === "etablissement"
        ? "Demandes de séjours"
        : "Demandes reçues";
  const estArtisan =
    statutsValides.includes("artisan") || (!statutsValides.length && metier === "artisan");
  const statutsManquants = ordreStatutsPro.filter(
    (statut) => !statutsValides.includes(statut),
  );
  const enAttente = dossiers.filter((dossier) => dossier.statut === "en_attente").length;
  const acceptees = dossiers.filter((dossier) => dossier.statut === "acceptee").length;
  const complements = dossiers.filter((dossier) => dossier.statut === "complement").length;

  return (
    <EspaceConsole
      eyebrow="Espace professionnel"
      titre={`Bonjour ${prenom}`}
      description={`${libelleMetier} · ${user.email} · Compte connecté`}
      fil="Espace professionnel"
      sections={[
        { href: "#demandes", label: titreDemandes },
        { href: "#statuts", label: "Mes statuts" },
        ...(estArtisan ? [{ href: "#commandes", label: "Commandes reçues" }] : []),
        { href: "#candidature", label: "Ma candidature" },
        { href: "#compte", label: "Mon compte" },
      ]}
      nom={nomComplet}
      email={user.email ?? "—"}
      initiales={initiales}
      note={
        <>
          Vos demandes reçues sont lues dans Supabase. Accepter ou refuser une demande notifie
          automatiquement le voyageur.
        </>
      }
      actions={
        <>
          <Link href="/" className="btn btn-light !py-2.5 !text-[0.75rem]">
            Voir le site
          </Link>
          <Link
            href="/pro"
            className="btn border border-sable/25 text-sable !py-2.5 !text-[0.75rem] hover:bg-sable/10"
          >
            Compléter mon dossier
          </Link>
          <LogoutButton className="btn border border-sable/25 text-sable !py-2.5 !text-[0.75rem] hover:bg-sable/10" />
        </>
      }
    >
      {(erreurProfil || erreurCandidatures) && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[0.75rem] leading-relaxed text-red-700"
        >
          Certaines informations de votre espace n’ont pas pu être chargées. Vérifiez que le schéma
          Supabase a bien été exécuté, puis rechargez la page.
        </p>
      )}

      <EspaceStats
        stats={[
          {
            label: "Candidatures",
            valeur: String(dossiers.length),
            note: "Dossiers déposés",
            icone: "M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8l-5-5zM14 3v5h5",
          },
          {
            label: "En attente",
            valeur: String(enAttente),
            note: "Examen de l’administration",
            icone: "M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
          },
          {
            label: "Acceptées",
            valeur: String(acceptees),
            note: "Statut professionnel actif",
            icone: "M20 6L9 17l-5-5",
          },
          {
            label: "Compléments",
            valeur: String(complements),
            note: "Pièces ou précisions demandées",
            icone: "M12 8v5M12 16h.01M10.3 3.9L2.6 17a1 1 0 00.9 1.5h17a1 1 0 00.9-1.5L13.7 3.9a1 1 0 00-1.4 0z",
          },
        ]}
      />

      <EspacePanel
        id="demandes"
        titre={titreDemandes}
        sousTitre="Les demandes envoyées depuis vos fiches arrivent ici. Vous les acceptez ou les refusez."
      >
        <PrestataireDemandes />
      </EspacePanel>

      {estArtisan && <EspacePanel
        id="commandes"
        titre="Commandes artisanales reçues"
        sousTitre="Les commandes passées depuis vos produits arrivent ici : confirmez-les, refusez-les ou marquez-les livrées."
      >
        <PrestataireCommandes />
      </EspacePanel>}

      <EspacePanel
        id="statuts"
        titre="Mes statuts et mes modules"
        sousTitre="Chaque statut validé ouvre ses propres modules. Un même compte peut en cumuler plusieurs."
        aside={
          <Link href="/comptes" className="text-[0.6875rem] font-semibold text-ocre hover:text-vert">
            Les types de compte
          </Link>
        }
      >
        {statutsValides.length === 0 ? (
          <div className="px-4 py-6">
            <p className="text-[0.8125rem] font-semibold text-vert">
              Aucun statut professionnel validé pour le moment.
            </p>
            <p className="mt-1 text-[0.75rem] leading-relaxed text-encre/50">
              Votre compte voyageur reste actif : vos réservations, vos commandes et vos échanges
              fonctionnent normalement. L’espace professionnel s’ouvrira dès l’acceptation d’un
              dossier par l’administration.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {statutsValides.map((statut) => (
              <div key={statut} className="rounded-xl border border-encre/10 bg-sable-50 p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[0.8125rem] font-semibold text-vert">
                    {statutsPro[statut].label}
                  </p>
                  <EspaceBadge label="Validé" classe="bg-marine text-sable" />
                </div>
                <p className="mt-1 text-[0.625rem] leading-relaxed text-encre/50">
                  {statutsPro[statut].resume}
                </p>
                <ul className="mt-2 space-y-1">
                  {statutsPro[statut].modules.map((module) => (
                    <li
                      key={module}
                      className="flex items-start gap-1.5 text-[0.6875rem] text-encre/60"
                    >
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ocre" />
                      {module}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        {statutsManquants.length > 0 && (
          <div className="border-t border-encre/10 px-4 py-3">
            <p className="text-[0.6875rem] leading-relaxed text-encre/50">
              Vous proposez une autre activité ? Un statut supplémentaire se demande séparément :{" "}
              <Link href="/pro" className="font-semibold text-ocre hover:text-vert">
                déposer un dossier
              </Link>{" "}
              pour {statutsManquants.map((statut) => statutsPro[statut].label).join(", ")}.
            </p>
          </div>
        )}
      </EspacePanel>

      <EspacePanel
        id="candidature"
        titre="Ma candidature professionnelle"
        sousTitre="Suivez l’examen de votre dossier par l’administration."
        aside={
          <Link href="/pro" className="btn btn-ghost !py-1.5 !text-[0.6875rem]">
            Déposer une candidature
          </Link>
        }
      >
        {dossiers.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-[0.8125rem] font-semibold text-vert">
              Aucune candidature professionnelle enregistrée.
            </p>
            <p className="mt-1 text-[0.75rem] text-encre/50">
              Déposez un dossier pour présenter votre activité.
            </p>
            <Link href="/pro" className="btn btn-primary mt-4 !py-2.5 !text-[0.75rem]">
              Devenir professionnel
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[48rem] border-collapse text-left text-[0.75rem]">
              <thead>
                <tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-[0.12em] text-encre/40">
                  <th className="px-4 py-2.5 font-semibold">Dossier</th>
                  <th className="px-3 py-2.5 font-semibold">Ville</th>
                  <th className="px-3 py-2.5 font-semibold">Déposée le</th>
                  <th className="px-4 py-2.5 font-semibold">Statut</th>
                </tr>
              </thead>
              <tbody>
                {dossiers.map((dossier) => {
                  const statut = statuts[dossier.statut] ?? {
                    label: dossier.statut,
                    classe: "bg-sable-100 text-encre/50",
                  };
                  return (
                    <tr
                      key={dossier.id}
                      className="border-b border-encre/8 transition-colors last:border-0 hover:bg-sable-50/70"
                    >
                      <td className="max-w-md px-4 py-3 align-top">
                        <p className="font-semibold text-vert">
                          {statutProDepuisMetier(dossier.metier)
                            ? statutsPro[statutProDepuisMetier(dossier.metier)!].label
                            : dossier.metier}
                        </p>
                        <p className="mt-0.5 text-[0.6875rem] text-encre/45">{dossier.nom}</p>
                        <p className="mt-1 line-clamp-2 text-[0.6875rem] leading-relaxed text-encre/50">
                          {dossier.experience}
                        </p>
                      </td>
                      <td className="px-3 py-3 align-top text-encre/55">{dossier.ville}</td>
                      <td className="whitespace-nowrap px-3 py-3 align-top text-[0.6875rem] text-encre/45">
                        {dateLisible(dossier.created_at)}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <EspaceBadge label={statut.label} classe={statut.classe} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </EspacePanel>

      <EspacePanel id="compte" titre="Mon compte" sousTitre="Informations rattachées à votre session KasaConnect.">
        <dl className="grid grid-cols-1 gap-px bg-encre/8 sm:grid-cols-2">
          {[
            ["Nom", nomComplet],
            ["E-mail", user.email ?? "—"],
            ["Rôle", roles[role].label],
            ["Métier", libelleMetier],
            ["Téléphone", monProfil?.telephone || "Non renseigné"],
            ["Compte créé le", dateLisible(monProfil?.created_at ?? user.created_at)],
          ].map(([label, valeur]) => (
            <div key={label} className="bg-surface px-4 py-3">
              <dt className="text-[0.5625rem] font-semibold uppercase tracking-[0.1em] text-encre/40">
                {label}
              </dt>
              <dd className="mt-1 break-words text-[0.75rem] font-medium text-encre/75">{valeur}</dd>
            </div>
          ))}
        </dl>
        <div className="border-t border-encre/10 px-4 py-3">
          <p className="rounded-lg bg-sauge px-3 py-2.5 text-[0.6875rem] leading-relaxed text-vert-600">
            Votre statut professionnel est actif. Pour modifier votre dossier ou vos informations,
            utilisez le formulaire de candidature ou contactez l’équipe depuis le centre d’aide.
          </p>
        </div>
      </EspacePanel>
    </EspaceConsole>
  );
}
