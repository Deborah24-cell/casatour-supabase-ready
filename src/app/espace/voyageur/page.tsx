import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";
import { fcfa } from "@/lib/data";
import {
  espacePourProfil,
  normaliserRole,
  roles,
  statutsProActifs,
} from "@/lib/roles";
import { EspaceConsole, EspacePanel, EspaceStats } from "@/components/espace-console";
import { NotificationsList } from "@/components/notifications-list";
import { VoyageurCommandes, type Commande } from "@/components/voyageur-commandes";
import { VoyageurReservations, type Reservation } from "@/components/voyageur-reservations";
import { VoyageurStatutPro, type Dossier } from "@/components/voyageur-statut-pro";

export const metadata: Metadata = {
  title: "Espace voyageur",
  description: "Vos réservations, votre profil et les informations de votre compte KasaConnect.",
};

type Profil = {
  prenom: string | null;
  nom: string | null;
  telephone: string | null;
  role: string | null;
  metier: string | null;
  created_at: string | null;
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
    { data: candidatures, error: erreurCandidatures },
  ] = await Promise.all([
      supabase
        .from("profiles")
        .select("prenom, nom, telephone, role, metier, created_at")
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
      supabase
        .from("professional_applications")
        .select("id, metier, ville, statut, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false }),
    ]);

  const monProfil = profil as Profil | null;
  const lignes = (reservations ?? []) as Reservation[];
  const commandesListe = (commandes ?? []) as Commande[];
  const dossiers = (candidatures ?? []) as Dossier[];
  const role = normaliserRole(monProfil?.role);
  // Toute inscription est un compte voyageur ; un statut professionnel actif
  // (ou un dossier en cours) redirige vers l’espace correspondant.
  if (role !== "voyageur") redirect(espacePourProfil(monProfil, dossiers, { versEspacePro: true }));
  const statutsActifs = statutsProActifs(monProfil, dossiers);
  const dossierEnCours = dossiers.find(
    (dossier) => dossier.statut === "en_attente" || dossier.statut === "complement",
  );
  const roleLisible = roles[role].label;
  const prenom = monProfil?.prenom?.trim() || user.email?.split("@")[0] || "voyageur";
  const nomComplet =
    [monProfil?.prenom, monProfil?.nom].filter(Boolean).join(" ") ||
    user.email ||
    "Compte KasaConnect";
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
        { href: "#statut-pro", label: "Statut professionnel" },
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
      {(erreurProfil || erreurReservations || erreurCommandes || erreurCandidatures) && (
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

      <VoyageurReservations lignes={lignes} />

      <VoyageurCommandes commandes={commandesListe} />

      <VoyageurStatutPro
        statutsActifs={statutsActifs}
        dossierEnCours={dossierEnCours}
        dossiers={dossiers}
      />

      <EspacePanel
        id="notifications"
        titre="Notifications"
        sousTitre="Les réponses des professionnels à vos demandes apparaissent ici."
      >
        <NotificationsList />
      </EspacePanel>

      <EspacePanel id="compte" titre="Mon compte" sousTitre="Informations rattachées à votre session KasaConnect.">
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
