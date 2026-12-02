import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";
import { fcfa } from "@/lib/data";
import { espacePourRole, normaliserRole, roles } from "@/lib/roles";
import {
  EspaceBadge,
  EspaceConsole,
  EspacePanel,
  EspaceStats,
} from "@/components/espace-console";
import { MessagesFil } from "@/components/messages-fil";
import { NotificationsList } from "@/components/notifications-list";
import { ReviewForm } from "@/components/review-form";

export const metadata: Metadata = {
  title: "Espace voyageur",
  description: "Vos réservations, votre profil et les informations de votre compte CasaTour.",
};

type StatutReservation = "en_attente" | "acceptee" | "refusee" | "annulee" | "payee";

type Reservation = {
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

type Profil = {
  prenom: string | null;
  nom: string | null;
  telephone: string | null;
  role: string | null;
  created_at: string | null;
};

const statuts: Record<StatutReservation, { label: string; classe: string }> = {
  en_attente: { label: "En attente", classe: "bg-ocre-100 text-ocre" },
  acceptee: { label: "Acceptée", classe: "bg-sauge text-vert-600" },
  refusee: { label: "Refusée", classe: "bg-encre/8 text-encre/50" },
  annulee: { label: "Annulée", classe: "bg-red-50 text-red-700" },
  payee: { label: "Payée", classe: "bg-vert text-sable" },
};

type StatutCommande = "en_attente" | "confirmee" | "refusee" | "annulee" | "livree";

type Commande = {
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
  livree: { label: "Livrée", classe: "bg-vert text-sable" },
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

export default async function EspaceVoyageurPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion?redirect=/espace/voyageur");

  const [
    { data: profil, error: erreurProfil },
    { data: reservations, error: erreurReservations },
    { data: commandes, error: erreurCommandes },
  ] = await Promise.all([
      supabase
        .from("profiles")
        .select("prenom, nom, telephone, role, created_at")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("reservation_requests")
        .select(
          "id, offre_nom, date_arrivee, date_depart, personnes, prix_unitaire, unite, statut, created_at",
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("product_orders")
        .select("id, produit_nom, quantite, prix_unitaire, livraison, mode, statut, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

  const monProfil = profil as Profil | null;
  const lignes = (reservations ?? []) as Reservation[];
  const commandesListe = (commandes ?? []) as Commande[];
  const role = normaliserRole(monProfil?.role);
  if (role !== "voyageur") redirect(espacePourRole(role));
  const roleLisible = roles[role].label;
  const prenom =
    monProfil?.prenom?.trim() || user.email?.split("@")[0] || "voyageur";
  const nomComplet =
    [monProfil?.prenom, monProfil?.nom].filter(Boolean).join(" ") ||
    user.email ||
    "Compte CasaTour";
  const initiales = nomComplet
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0]?.toUpperCase())
    .join("");
  const enAttente = lignes.filter((ligne) => ligne.statut === "en_attente").length;
  const confirmees = lignes.filter(
    (ligne) => ligne.statut === "acceptee" || ligne.statut === "payee",
  ).length;
  const montantEstime = lignes
    .filter((ligne) => ligne.statut !== "refusee" && ligne.statut !== "annulee")
    .reduce((total, ligne) => total + ligne.prix_unitaire * ligne.personnes, 0);

  return (
    <EspaceConsole
      eyebrow="Espace voyageur"
      titre={`Bonjour ${prenom}`}
      description={`${roleLisible} · ${user.email} · Compte connecté`}
      fil="Espace voyageur"
      sections={[
        { href: "#reservations", label: "Mes réservations" },
        { href: "#commandes", label: "Mes commandes" },
        { href: "#notifications", label: "Notifications" },
        { href: "#compte", label: "Mon compte" },
      ]}
      nom={nomComplet}
      email={user.email ?? "—"}
      initiales={initiales}
      note={
        <>
          Les réservations affichées ici sont celles enregistrées avec{" "}
          <span className="font-semibold text-vert">{user.email}</span>.
        </>
      }
      actions={
        <>
          <Link href="/destinations" className="btn btn-light !py-2.5 !text-[0.75rem]">
            Découvrir les offres
          </Link>
          <LogoutButton className="btn border border-sable/25 text-sable !py-2.5 !text-[0.75rem] hover:bg-sable/10" />
        </>
      }
    >
      {(erreurProfil || erreurReservations || erreurCommandes) && (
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
            label: "Demandes",
            valeur: String(lignes.length),
            note: "Toutes les demandes",
            icone: "M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8l-5-5zM14 3v5h5",
          },
          {
            label: "En attente",
            valeur: String(enAttente),
            note: "Réponse du professionnel",
            icone: "M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
          },
          {
            label: "Confirmées",
            valeur: String(confirmees),
            note: "Acceptées ou payées",
            icone: "M20 6L9 17l-5-5",
          },
          {
            label: "Montant estimé",
            valeur: fcfa(montantEstime),
            note: "Hors demandes refusées",
            icone: "M3 7h18v12H3zM3 7l2-3h14l2 3M16 13h2",
          },
        ]}
      />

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

      <EspacePanel
        id="commandes"
        titre="Mes commandes artisanales"
        sousTitre="Suivez la confirmation de l’artisan et échangez sur la livraison."
        aside={
          <Link
            href="/boutique"
            className="text-[0.6875rem] font-semibold text-ocre hover:text-vert"
          >
            Voir la boutique
          </Link>
        }
      >
        {commandesListe.length === 0 ? (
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
                {commandesListe.map((commande) => {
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

      <EspacePanel
        id="notifications"
        titre="Notifications"
        sousTitre="Les réponses des professionnels à vos demandes apparaissent ici."
      >
        <NotificationsList />
      </EspacePanel>

      <EspacePanel id="compte" titre="Mon compte" sousTitre="Informations rattachées à votre session CasaTour.">
        <dl className="grid grid-cols-1 gap-px bg-encre/8 sm:grid-cols-2">
          {[
            ["Nom", nomComplet],
            ["E-mail", user.email ?? "—"],
            ["Rôle", roleLisible],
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
            Vous proposez une activité ?{" "}
            <Link href="/pro" className="font-semibold underline underline-offset-2">
              Demandez un statut professionnel
            </Link>
            .
          </p>
        </div>
      </EspacePanel>
    </EspaceConsole>
  );
}
