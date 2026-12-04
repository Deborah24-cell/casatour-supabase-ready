import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";
import {
  espacePourRole,
  normaliserRole,
  permissions,
  permissionsDe,
  permissionsModerateur,
  roles,
} from "@/lib/roles";
import {
  EspaceBadge,
  EspaceConsole,
  EspacePanel,
  EspaceStats,
} from "@/components/espace-console";

export const metadata: Metadata = {
  title: "Espace modérateur",
  description:
    "Espace modérateur KasaConnect : consultation des candidatures professionnelles et suivi de la modération.",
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
  role: string | null;
  created_at: string | null;
};

const statuts: Record<Statut, { label: string; classe: string }> = {
  en_attente: { label: "À examiner", classe: "bg-sauge text-vert-600" },
  acceptee: { label: "Acceptée", classe: "bg-marine text-sable" },
  refusee: { label: "Refusée", classe: "bg-encre/8 text-encre/50" },
  complement: { label: "Complément demandé", classe: "bg-ocre-100 text-ocre" },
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

export default async function EspaceModerateurPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion?redirect=/espace/moderateur");

  const [{ data: profil, error: erreurProfil }, { data: candidatures, error: erreurCandidatures }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("prenom, nom, role, created_at")
        .eq("id", user.id)
        .maybeSingle(),
      supabase.rpc("candidatures_moderation"),
    ]);

  const monProfil = profil as Profil | null;
  const role = normaliserRole(monProfil?.role);
  if (role !== "moderateur") redirect(espacePourRole(role));
  const droits = permissionsDe(monProfil);
  const droitsNonAccordes = permissionsModerateur.filter((droit) => !droits.includes(droit));

  const dossiers = (candidatures ?? []) as Candidature[];
  const prenom = monProfil?.prenom?.trim() || user.email?.split("@")[0] || "modérateur";
  const nomComplet =
    [monProfil?.prenom, monProfil?.nom].filter(Boolean).join(" ") ||
    user.email ||
    "Compte modérateur";
  const initiales = nomComplet
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0]?.toUpperCase())
    .join("");
  const enAttente = dossiers.filter((dossier) => dossier.statut === "en_attente").length;
  const acceptees = dossiers.filter((dossier) => dossier.statut === "acceptee").length;
  const refusees = dossiers.filter((dossier) => dossier.statut === "refusee").length;

  return (
    <EspaceConsole
      eyebrow="Espace modérateur"
      titre={`Bonjour ${prenom}`}
      description={`${roles[role].label} · ${user.email} · Lecture seule`}
      fil="Espace modérateur"
      sections={[
        { href: "#candidatures", label: "Candidatures" },
        { href: "#droits", label: "Mes droits" },
        { href: "#compte", label: "Mon compte" },
      ]}
      nom={nomComplet}
      email={user.email ?? "—"}
      initiales={initiales}
      note={
        <>
          Vous consultez les candidatures professionnelles. La modification des statuts et les
          opérations sensibles restent réservées à l’administration.
        </>
      }
      actions={
        <>
          <Link href="/" className="btn btn-light !py-2.5 !text-[0.75rem]">
            Voir le site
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
          Les candidatures ne peuvent pas être chargées. Vérifiez que la fonction
          `public.candidatures_moderation()` a été appliquée avec `supabase/schema.sql`, puis
          rechargez la page.
        </p>
      )}

      <EspaceStats
        stats={[
          {
            label: "Candidatures",
            valeur: String(dossiers.length),
            note: "Tous les dossiers",
            icone: "M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8l-5-5zM14 3v5h5",
          },
          {
            label: "À examiner",
            valeur: String(enAttente),
            note: "En attente de décision",
            icone: "M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
          },
          {
            label: "Acceptées",
            valeur: String(acceptees),
            note: "Validées par l’administration",
            icone: "M20 6L9 17l-5-5",
          },
          {
            label: "Refusées",
            valeur: String(refusees),
            note: "Dossiers clos",
            icone: "M18 6L6 18M6 6l12 12",
          },
        ]}
      />

      <EspacePanel
        id="candidatures"
        titre="Candidatures professionnelles"
        sousTitre="Lecture seule via une fonction dédiée : l’e-mail et le téléphone ne sont jamais transmis."
        aside={
          <span className="rounded bg-sauge px-2 py-1 text-[0.5rem] font-semibold uppercase tracking-[0.08em] text-vert-600">
            Lecture seule
          </span>
        }
      >
        {dossiers.length === 0 ? (
          <p className="px-4 py-6 text-[0.75rem] text-encre/50">
            Aucune candidature enregistrée pour le moment.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] border-collapse text-left text-[0.75rem]">
              <thead>
                <tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-[0.12em] text-encre/40">
                  <th className="px-4 py-2.5 font-semibold">Dossier</th>
                  <th className="px-3 py-2.5 font-semibold">Ville</th>
                  <th className="px-3 py-2.5 font-semibold">Expérience</th>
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
                      <td className="px-4 py-3 align-top">
                        <p className="font-semibold text-vert">{dossier.metier}</p>
                        <p className="mt-0.5 text-[0.6875rem] text-encre/45">{dossier.nom}</p>
                      </td>
                      <td className="px-3 py-3 align-top text-encre/55">{dossier.ville}</td>
                      <td className="max-w-sm px-3 py-3 align-top text-[0.6875rem] leading-relaxed text-encre/50">
                        <p className="line-clamp-2">{dossier.experience}</p>
                      </td>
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
        <p className="border-t border-encre/10 px-4 py-3 text-[0.625rem] leading-relaxed text-encre/40">
          La décision finale et la modification des statuts sont réservées aux administrateurs.
        </p>
      </EspacePanel>

      <EspacePanel
        id="droits"
        titre="Mes droits de modération"
        sousTitre="Droits accordés par l’administrateur principal. Aucun accès financier ni configuration globale."
        aside={
          <Link href="/comptes" className="text-[0.6875rem] font-semibold text-ocre hover:text-vert">
            Les types de compte
          </Link>
        }
      >
        <div className="grid gap-3 p-4 sm:grid-cols-2">
          <div>
            <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.1em] text-encre/40">
              Autorisé
            </p>
            <ul className="mt-2 space-y-1.5">
              {droits.map((droit) => (
                <li
                  key={droit}
                  className="flex items-start gap-2 text-[0.75rem] leading-relaxed text-encre/65"
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cuivre" />
                  {permissions[droit].label}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-sable-100 p-3.5">
            <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.1em] text-encre/40">
              Réservé à l’administrateur principal
            </p>
            <ul className="mt-2 space-y-1.5">
              {[
                "Valider ou refuser un statut professionnel",
                "Gérer les commissions et les reversements",
                "Superviser les paiements et opérations financières",
                "Modifier les paramètres généraux et les règles de sécurité",
                "Nommer ou retirer un sous-administrateur",
              ].map((interdit) => (
                <li
                  key={interdit}
                  className="flex items-start gap-2 text-[0.75rem] leading-relaxed text-encre/50"
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-red-400" />
                  {interdit}
                </li>
              ))}
            </ul>
            {droitsNonAccordes.length > 0 && (
              <p className="mt-3 border-t border-encre/10 pt-2.5 text-[0.625rem] leading-relaxed text-encre/40">
                Droits de modération non accordés à votre compte :{" "}
                {droitsNonAccordes.map((droit) => permissions[droit].label).join(", ")}.
              </p>
            )}
          </div>
        </div>
        <p className="border-t border-encre/10 px-4 py-3 text-[0.625rem] leading-relaxed text-encre/40">
          Les décisions sensibles (validation d’un professionnel, commissions, sanctions
          contractuelles) sont transmises à l’administrateur principal. Chaque action de modération
          est journalisée.
        </p>
      </EspacePanel>

      <EspacePanel id="compte" titre="Mon compte" sousTitre="Informations rattachées à votre session KasaConnect.">
        <dl className="grid grid-cols-1 gap-px bg-encre/8 sm:grid-cols-2">
          {[
            ["Nom", nomComplet],
            ["E-mail", user.email ?? "—"],
            ["Rôle", roles[role].label],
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
      </EspacePanel>
    </EspaceConsole>
  );
}
