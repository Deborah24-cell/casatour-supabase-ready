import Link from "next/link";
import { fcfa } from "@/lib/data";
import { EspaceBadge, EspacePanel } from "@/components/espace-console";
import { MessagesFil } from "@/components/messages-fil";
import { ReviewForm } from "@/components/review-form";

type StatutCommande = "en_attente" | "confirmee" | "refusee" | "annulee" | "livree";

export type Commande = {
  id: string;
  produit_nom: string;
  quantite: number;
  prix_unitaire: number;
  livraison: string;
  mode: "immediate" | "demande";
  statut: StatutCommande;
  created_at: string;
};

const statutsCommande: Record<StatutCommande, { label: string; classe: string }> = {
  en_attente: { label: "En attente", classe: "bg-ocre-100 text-ocre" },
  confirmee: { label: "Confirmée", classe: "bg-sauge text-vert-600" },
  refusee: { label: "Refusée", classe: "bg-encre/8 text-encre/50" },
  annulee: { label: "Annulée", classe: "bg-red-50 text-red-700" },
  livree: { label: "Livrée", classe: "bg-marine text-sable" },
};

export function VoyageurCommandes({ commandes }: { commandes: Commande[] }) {
  return (
    <EspacePanel
      id="commandes"
      titre="Mes commandes artisanales"
      sousTitre="Suivez la confirmation de l’artisan et échangez sur la livraison."
      aside={
        <Link href="/boutique" className="text-[0.6875rem] font-semibold text-ocre hover:text-vert">
          Voir la boutique
        </Link>
      }
    >
      {commandes.length === 0 ? (
        <div className="px-4 py-8 text-center">
          <p className="text-[0.8125rem] font-semibold text-vert">
            Aucune commande artisanale pour le moment.
          </p>
          <p className="mt-1 text-[0.75rem] text-encre/50">
            Les pièces commandées depuis la boutique apparaissent ici.
          </p>
          <Link href="/boutique" className="btn btn-primary mt-4 !py-2.5 !text-[0.75rem]">
            Découvrir l’artisanat
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] border-collapse text-left text-[0.75rem]">
            <thead>
              <tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-[0.12em] text-encre/40">
                <th className="px-4 py-2.5 font-semibold">Produit</th>
                <th className="px-3 py-2.5 font-semibold">Quantité</th>
                <th className="px-3 py-2.5 text-right font-semibold">Montant</th>
                <th className="px-3 py-2.5 font-semibold">Statut</th>
                <th className="px-4 py-2.5 font-semibold">Échange</th>
                <th className="px-4 py-2.5 font-semibold">Avis</th>
              </tr>
            </thead>
            <tbody>
              {commandes.map((commande) => {
                const statut = statutsCommande[commande.statut] ?? {
                  label: commande.statut,
                  classe: "bg-sable-100 text-encre/50",
                };
                return (
                  <tr key={commande.id} className="border-b border-encre/8 last:border-0">
                    <td className="px-4 py-3 align-top">
                      <p className="font-semibold text-vert">{commande.produit_nom}</p>
                      <p className="mt-0.5 text-[0.5625rem] uppercase tracking-[0.08em] text-encre/35">
                        Réf. {commande.id.slice(0, 8)} ·{" "}
                        {commande.mode === "immediate" ? "Commande" : "Sur demande"}
                      </p>
                      <p className="mt-0.5 text-[0.625rem] text-encre/45">
                        Livraison : {commande.livraison}
                      </p>
                    </td>
                    <td className="px-3 py-3 align-top text-encre/55">{commande.quantite}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right align-top font-semibold text-vert">
                      {fcfa(commande.prix_unitaire * commande.quantite)}
                    </td>
                    <td className="px-3 py-3 align-top">
                      <EspaceBadge label={statut.label} classe={statut.classe} />
                    </td>
                    <td className="px-4 py-3 align-top">
                      <MessagesFil commandeId={commande.id} titre={commande.produit_nom} />
                    </td>
                    <td className="px-4 py-3 align-top">
                      {(commande.statut === "confirmee" || commande.statut === "livree") && (
                        <ReviewForm orderId={commande.id} titre={commande.produit_nom} />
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
        Aucun paiement n’est débité dans cette version. L’artisan confirme la commande, puis
        l’échange direct reste ouvert pour organiser la livraison.
      </p>
    </EspacePanel>
  );
}
