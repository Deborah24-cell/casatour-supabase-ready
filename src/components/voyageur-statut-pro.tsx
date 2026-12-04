import Link from "next/link";
import {
  ordreStatutsPro,
  statutProDepuisMetier,
  statutsPro,
  type StatutPro,
} from "@/lib/roles";
import { EspaceBadge, EspacePanel } from "@/components/espace-console";

export type Dossier = {
  id: string;
  metier: string;
  ville: string;
  statut: "en_attente" | "acceptee" | "refusee" | "complement";
  created_at: string;
};

const statutsDossier: Record<Dossier["statut"], { label: string; classe: string }> = {
  en_attente: { label: "En attente", classe: "bg-ocre-100 text-ocre" },
  acceptee: { label: "Accepté", classe: "bg-marine text-sable" },
  refusee: { label: "Refusé", classe: "bg-encre/8 text-encre/50" },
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

export function VoyageurStatutPro({
  statutsActifs,
  dossierEnCours,
  dossiers,
}: {
  statutsActifs: StatutPro[];
  dossierEnCours?: Dossier;
  dossiers: Dossier[];
}) {
  return (
    <EspacePanel
      id="statut-pro"
      titre="Statut professionnel"
      sousTitre="Facultatif : votre compte reste un compte voyageur tant qu’aucun statut n’est validé."
      aside={
        <Link href="/comptes" className="text-[0.6875rem] font-semibold text-ocre hover:text-vert">
          Les types de compte
        </Link>
      }
    >
      <div className="px-4 py-4">
        {statutsActifs.length > 0 ? (
          <div>
            <p className="text-[0.8125rem] font-semibold text-vert">
              Vous exercez {statutsActifs.length > 1 ? "plusieurs activités" : "une activité"} sur
              KasaConnect.
            </p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              {statutsActifs.map((statut) => (
                <li key={statut} className="rounded-xl bg-sauge px-3 py-2.5">
                  <p className="text-[0.75rem] font-semibold text-vert">
                    {statutsPro[statut].label}
                  </p>
                  <p className="mt-0.5 text-[0.625rem] leading-relaxed text-vert-600">
                    {statutsPro[statut].resume}
                  </p>
                </li>
              ))}
            </ul>
            <Link
              href="/espace/professionnel"
              className="btn btn-primary mt-3 !py-2.5 !text-[0.75rem]"
            >
              Ouvrir mon espace professionnel
            </Link>
          </div>
        ) : (
          <div>
            <p className="text-[0.8125rem] font-semibold text-vert">
              Votre compte est un compte voyageur.
            </p>
            <p className="mt-1 max-w-2xl text-[0.75rem] leading-relaxed text-encre/55">
              C’est le compte ouvert à l’inscription : réservations, commandes, communauté,
              enregistrements et assistant. Aucun statut professionnel n’est accordé
              automatiquement. Si vous proposez une activité, vous pouvez déposer une demande —
              c’est facultatif.
            </p>
            {dossierEnCours && (
              <p className="mt-3 rounded-lg bg-ocre-100 px-3 py-2.5 text-[0.6875rem] leading-relaxed text-ocre">
                Dossier « {dossierEnCours.metier} » en cours d’examen par l’administration.
                {dossierEnCours.statut === "complement"
                  ? " Un complément vous est demandé."
                  : " Vous serez notifié de la décision."}
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/pro" className="btn btn-primary !py-2.5 !text-[0.75rem]">
                Devenir professionnel
              </Link>
              <Link href="/comptes" className="btn btn-ghost !py-2.5 !text-[0.75rem]">
                Comparer les statuts
              </Link>
            </div>
          </div>
        )}

        {dossiers.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left text-[0.75rem]">
              <thead>
                <tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-[0.12em] text-encre/40">
                  <th className="px-2 py-2 font-semibold">Statut demandé</th>
                  <th className="px-2 py-2 font-semibold">Ville</th>
                  <th className="px-2 py-2 font-semibold">Déposé le</th>
                  <th className="px-2 py-2 font-semibold">Décision</th>
                </tr>
              </thead>
              <tbody>
                {dossiers.map((dossier) => {
                  const statut = statutsDossier[dossier.statut];
                  const libelle = statutProDepuisMetier(dossier.metier);
                  return (
                    <tr key={dossier.id} className="border-b border-encre/8 last:border-0">
                      <td className="px-2 py-2.5 align-top font-medium text-vert">
                        {libelle ? statutsPro[libelle].label : dossier.metier}
                      </td>
                      <td className="px-2 py-2.5 align-top text-encre/55">{dossier.ville}</td>
                      <td className="whitespace-nowrap px-2 py-2.5 align-top text-[0.6875rem] text-encre/45">
                        {dateLisible(dossier.created_at)}
                      </td>
                      <td className="px-2 py-2.5 align-top">
                        <EspaceBadge label={statut.label} classe={statut.classe} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {statutsActifs.length > 0 && statutsActifs.length < ordreStatutsPro.length && (
          <p className="mt-3 text-[0.6875rem] leading-relaxed text-encre/45">
            Un même compte peut cumuler plusieurs statuts : chaque métier fait l’objet d’un
            dossier séparé, examiné séparément.{" "}
            <Link href="/pro" className="font-semibold text-ocre hover:text-vert">
              Demander un statut supplémentaire
            </Link>
          </p>
        )}
      </div>
    </EspacePanel>
  );
}
