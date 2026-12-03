import Link from "next/link";
import { fcfa } from "@/lib/data";
import { EspaceBadge, EspacePanel } from "@/components/espace-console";
import { MessagesFil } from "@/components/messages-fil";
import { ReviewForm } from "@/components/review-form";

type StatutReservation = "en_attente" | "acceptee" | "refusee" | "annulee" | "payee";

export type Reservation = {
  id: string;
  offre_nom: string;
  date_arrivee: string;
  date_depart: string;
  personnes: number;
  prix_unitaire: number;
  unite: string;
  statut: StatutReservation;
  created_at: string;
};

const statuts: Record<StatutReservation, { label: string; classe: string }> = {
  en_attente: { label: "En attente", classe: "bg-ocre-100 text-ocre" },
  acceptee: { label: "Acceptée", classe: "bg-sauge text-vert-600" },
  refusee: { label: "Refusée", classe: "bg-encre/8 text-encre/50" },
  annulee: { label: "Annulée", classe: "bg-red-50 text-red-700" },
  payee: { label: "Payée", classe: "bg-marine text-sable" },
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

export function VoyageurReservations({ lignes }: { lignes: Reservation[] }) {
  return (
    <EspacePanel
      id="reservations"
      titre="Mes demandes de réservation"
      sousTitre="Suivez la réponse du professionnel et le statut de chaque demande."
      aside={
        <Link href="/aide" className="text-[0.6875rem] font-semibold text-ocre hover:text-vert">
          Règles et délais
        </Link>
      }
    >
      {lignes.length === 0 ? (
        <div className="px-4 py-8 text-center">
          <p className="text-[0.8125rem] font-semibold text-vert">
            Vous n’avez pas encore de demande de réservation.
          </p>
          <p className="mt-1 text-[0.75rem] text-encre/50">
            Choisissez une destination ou une activité pour commencer.
          </p>
          <Link href="/destinations" className="btn btn-primary mt-4 !py-2.5 !text-[0.75rem]">
            Explorer les destinations
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] border-collapse text-left text-[0.75rem]">
            <thead>
              <tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-[0.12em] text-encre/40">
                <th className="px-4 py-2.5 font-semibold">Offre</th>
                <th className="px-3 py-2.5 font-semibold">Dates</th>
                <th className="px-3 py-2.5 font-semibold">Voyageurs</th>
                <th className="px-3 py-2.5 text-right font-semibold">Montant</th>
                <th className="px-4 py-2.5 font-semibold">Statut</th>
                <th className="px-4 py-2.5 font-semibold">Échange</th>
                <th className="px-4 py-2.5 font-semibold">Avis</th>
              </tr>
            </thead>
            <tbody>
              {lignes.map((ligne) => {
                const statut = statuts[ligne.statut] ?? {
                  label: ligne.statut,
                  classe: "bg-sable-100 text-encre/50",
                };
                return (
                  <tr
                    key={ligne.id}
                    className="border-b border-encre/8 transition-colors last:border-0 hover:bg-sable-50/70"
                  >
                    <td className="px-4 py-3 align-top">
                      <p className="font-semibold text-vert">{ligne.offre_nom}</p>
                      <p className="mt-0.5 text-[0.5625rem] uppercase tracking-[0.08em] text-encre/35">
                        Réf. {ligne.id.slice(0, 8)}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 align-top text-[0.6875rem] text-encre/55">
                      {dateLisible(ligne.date_arrivee)} – {dateLisible(ligne.date_depart)}
                    </td>
                    <td className="px-3 py-3 align-top text-encre/55">
                      {ligne.personnes} personne{ligne.personnes > 1 ? "s" : ""}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-right align-top font-semibold text-vert">
                      {fcfa(ligne.prix_unitaire * ligne.personnes)}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <EspaceBadge label={statut.label} classe={statut.classe} />
                    </td>
                    <td className="px-4 py-3 align-top">
                      <MessagesFil demandeId={ligne.id} titre={ligne.offre_nom} />
                    </td>
                    <td className="px-4 py-3 align-top">
                      {(ligne.statut === "acceptee" || ligne.statut === "payee") && (
                        <ReviewForm reservationId={ligne.id} titre={ligne.offre_nom} />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="border-t border-encre/10 px-4 py-3 text-[0.625rem] leading-relaxed text-encre/40">
        Une demande acceptée doit être payée sous 24 h. Aucun paiement n’est traité par cette
        version de démonstration.
      </p>
    </EspacePanel>
  );
}
