import type { Metadata } from "next";
import Link from "next/link";
import { signalements, validations } from "@/lib/content";
import { fcfa } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/logout-button";

export const metadata: Metadata = {
  title: "Administration",
  description: "Espace d'administration CasaTour : validations professionnelles, modération, commissions et journal.",
};

const stats = [
  { label: "Comptes", valeur: "1 248", note: "+42 ce mois" },
  { label: "Validations en attente", valeur: "3", note: "dont 1 complément demandé" },
  { label: "Signalements ouverts", valeur: "4", note: "2 prioritaires" },
  { label: "Réservations du jour", valeur: "17", note: "3 à confirmer" },
];

const commissions = [
  { categorie: "Guides touristiques", taux: "12 %" },
  { categorie: "Hébergements", taux: "10 %" },
  { categorie: "Activités & circuits", taux: "15 %" },
  { categorie: "Artisanat", taux: "8 %" },
  { categorie: "Autres services", taux: "10 %" },
];

const journal = [
  { heure: "09:41", action: "Validation refusée", detail: "PR-1183 · justificatif illisible", acteur: "mod.kone" },
  { heure: "09:14", action: "Signalement créé", detail: "SG-342 · publication hors plateforme", acteur: "système" },
  { heure: "08:57", action: "Commission modifiée", detail: "Artisanat · 8 % (entrée en vigueur 26/12)", acteur: "admin.principal" },
  { heure: "08:32", action: "Session révoquée", detail: "Compte #482 · connexion inhabituelle", acteur: "système" },
  { heure: "Hier", action: "Remboursement validé", detail: "CT-2390 · 45 000 FCFA", acteur: "admin.principal" },
];

const gravites = {
  Élevée: "bg-red-50 text-red-700",
  Moyenne: "bg-ocre-100 text-ocre",
  Faible: "bg-sable-100 text-encre/50",
};

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion?redirect=/admin");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "administrateur" && user.app_metadata?.role !== "administrateur") redirect("/");
  return (
    <>
      <section className="bg-vert-700 py-10 text-sable">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-sable/50">
            <Link href="/" className="hover:text-sable">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">Administration</span>
          </nav>
          <div className="mt-5 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow eyebrow-light">Administration</p>
              <h1 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">
                Supervision de la plateforme
              </h1>
              <p className="mt-2 text-[0.813rem] text-sable/60">
                Administrateur principal · double authentification active
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/tableau-de-bord" className="btn btn-light !py-2.5 !text-[0.75rem]">
                Espaces professionnels
              </Link>
              <LogoutButton className="btn border border-sable/25 text-sable !py-2.5 !text-[0.75rem] hover:bg-sable/10" />
            </div>
          </div>
          <nav aria-label="Sections d'administration" className="mt-6 flex gap-2 overflow-x-auto pb-1">
            {["Vue d'ensemble", "Validations", "Modération", "Commissions", "Journal"].map(
              (item, index) => (
                <a
                  key={item}
                  href={`#${["vue", "validations", "moderation", "commissions", "journal"][index]}`}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-[0.75rem] font-semibold transition ${
                    index === 0
                      ? "bg-sable text-vert"
                      : "bg-sable/10 text-sable/70 hover:bg-sable/20 hover:text-sable"
                  }`}
                >
                  {item}
                </a>
              ),
            )}
          </nav>
        </div>
      </section>

      <div className="container-x mt-8 space-y-8">
        <p className="rounded-xl border border-dashed border-encre/15 bg-white/60 px-4 py-2.5 text-[0.6875rem] text-encre/45">
          Démonstration : données fictives. Les actions administratives réelles seront protégées par
          permissions, MFA et journalisation côté serveur.
        </p>

        <section id="vue" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-encre/10 bg-white p-4">
              <p className="text-[0.625rem] uppercase tracking-[0.15em] text-encre/40">
                {stat.label}
              </p>
              <p className="mt-1.5 font-display text-2xl text-vert">{stat.valeur}</p>
              <p className="mt-1 text-[0.625rem] text-encre/40">{stat.note}</p>
            </div>
          ))}
        </section>

        <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr] xl:items-start">
          <section id="validations" className="min-w-0 rounded-2xl border border-encre/10 bg-white p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-xl text-vert">Demandes de statut professionnel</h2>
                <p className="mt-0.5 text-[0.6875rem] text-encre/45">
                  Accepter, refuser ou demander un complément.
                </p>
              </div>
              <span className="rounded-full bg-ocre-100 px-2.5 py-1 text-[0.5625rem] font-bold uppercase tracking-wider text-ocre">
                3 dossiers
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {validations.map((dossier) => (
                <div
                  key={dossier.id}
                  className="rounded-xl border border-encre/10 p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[0.8125rem] font-semibold text-vert">{dossier.nom}</p>
                      <p className="mt-0.5 text-[0.6875rem] text-encre/45">
                        {dossier.metier} · {dossier.ville}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[0.5625rem] font-semibold ${
                        dossier.statut === "À examiner"
                          ? "bg-sauge text-vert-600"
                          : "bg-ocre-100 text-ocre"
                      }`}
                    >
                      {dossier.statut}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-encre/8 pt-2.5 text-[0.625rem] text-encre/40">
                    <span>
                      {dossier.id} · déposé {dossier.depot} · {dossier.pieces} pièces
                    </span>
                    <span className="flex gap-1.5">
                      <button
                        type="button"
                        className="rounded-full bg-vert px-2.5 py-1 text-[0.625rem] font-semibold text-sable transition hover:bg-vert-600"
                      >
                        Valider
                      </button>
                      <button
                        type="button"
                        className="rounded-full border border-encre/15 px-2.5 py-1 text-[0.625rem] font-semibold text-encre/55 transition hover:border-ocre hover:text-ocre"
                      >
                        Complément
                      </button>
                      <button
                        type="button"
                        className="rounded-full border border-encre/15 px-2.5 py-1 text-[0.625rem] font-semibold text-encre/55 transition hover:border-red-300 hover:text-red-700"
                      >
                        Refuser
                      </button>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="moderation" className="min-w-0 rounded-2xl border border-encre/10 bg-white p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl text-vert">Modération</h2>
              <Link href="/aide" className="text-[0.625rem] font-semibold text-ocre hover:text-vert">
                Procédure
              </Link>
            </div>
            <ul className="mt-3 divide-y divide-encre/8">
              {signalements.map((signalement) => (
                <li key={signalement.id} className="py-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[0.75rem] font-semibold leading-snug text-vert">
                      {signalement.cible}
                    </p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[0.5rem] font-bold uppercase tracking-wider ${gravites[signalement.gravite]}`}
                    >
                      {signalement.gravite}
                    </span>
                  </div>
                  <p className="mt-1 text-[0.6875rem] leading-relaxed text-encre/50">
                    {signalement.motif}
                  </p>
                  <p className="mt-1.5 flex items-center justify-between text-[0.5625rem] text-encre/35">
                    <span>
                      {signalement.id} · {signalement.date}
                    </span>
                    <span className="font-semibold text-encre/45">{signalement.etat}</span>
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-3 rounded-lg bg-sable-100 px-3 py-2 text-[0.625rem] leading-relaxed text-encre/45">
              Les modérateurs n&apos;ont pas accès aux opérations financières ni à la configuration
              globale. Chaque mesure autorisée est journalisée.
            </p>
          </section>
        </div>

        <div className="grid gap-5 xl:grid-cols-[1fr_1.2fr] xl:items-start">
          <section id="commissions" className="min-w-0 rounded-2xl border border-encre/10 bg-white p-5">
            <h2 className="font-display text-xl text-vert">Commissions par catégorie</h2>
            <p className="mt-0.5 text-[0.6875rem] text-encre/45">
              Taux indicatifs de démonstration, non contractuels.
            </p>
            <table className="mt-4 w-full border-collapse text-left text-[0.75rem]">
              <thead>
                <tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-wider text-encre/40">
                  <th className="pb-2 font-semibold">Catégorie</th>
                  <th className="pb-2 text-right font-semibold">Taux CasaTour</th>
                </tr>
              </thead>
              <tbody>
                {commissions.map((c) => (
                  <tr key={c.categorie} className="border-b border-encre/8 last:border-0">
                    <td className="py-2.5 text-encre/65">{c.categorie}</td>
                    <td className="py-2.5 text-right font-semibold text-vert">{c.taux}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 rounded-lg bg-ocre-100 px-3 py-2 text-[0.625rem] leading-relaxed text-encre/50">
              Toute modification respecte un préavis proposé de 30 jours et ne s&apos;applique
              qu&apos;aux transactions postérieures à son entrée en vigueur. Les frais du
              prestataire et les taxes restent distingués.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[0.625rem] text-encre/40">
                Exemple guide : {fcfa(50000)} → commission 12 %
              </p>
              <button
                type="button"
                className="rounded-full border border-vert/20 px-3 py-1.5 text-[0.6875rem] font-semibold text-vert transition hover:bg-vert hover:text-sable"
              >
                Modifier les taux
              </button>
            </div>
          </section>

          <section id="journal" className="min-w-0 rounded-2xl border border-encre/10 bg-white p-5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl text-vert">Journal d&apos;activité</h2>
              <span className="text-[0.625rem] text-encre/35">Opérations sensibles</span>
            </div>
            <ul className="mt-3 divide-y divide-encre/8">
              {journal.map((entree) => (
                <li
                  key={`${entree.heure}-${entree.detail}`}
                  className="flex items-start gap-3 py-2.5 text-[0.6875rem]"
                >
                  <span className="w-12 shrink-0 text-encre/35">{entree.heure}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-vert">{entree.action}</p>
                    <p className="mt-0.5 truncate text-encre/50">{entree.detail}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-sable-100 px-2 py-0.5 text-[0.5625rem] text-encre/45">
                    {entree.acteur}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.625rem] leading-relaxed text-encre/40">
              Les journaux de sécurité sont conservés selon une politique distincte et ne sont pas
              supprimés avec le compte lorsque la loi impose leur conservation.
            </p>
          </section>
        </div>

        <section className="rounded-2xl border border-encre/10 bg-white p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-xl text-vert">Administrateurs secondaires</h2>
              <p className="mt-1 max-w-2xl text-[0.75rem] leading-relaxed text-encre/50">
                Les permissions des modérateurs sont définies par l&apos;administrateur principal :
                modération des contenus et signalements uniquement, sans accès financier ni
                configuration globale.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost shrink-0 !py-2 !text-[0.75rem]"
            >
              Gérer les rôles
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
