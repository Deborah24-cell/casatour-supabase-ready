import Link from "next/link";
import { MAX_SOUS_ADMIN, permissionsPrincipal, permissionsModerateur } from "@/lib/roles";

export type MembreEquipe = {
  id: string;
  prenom: string | null;
  nom: string | null;
  role: string;
};

export function AdminEquipe({
  nomAdmin,
  email,
  sousAdmins,
  placesLibres,
  droitsPrincipal,
}: {
  nomAdmin: string;
  email: string;
  sousAdmins: MembreEquipe[];
  placesLibres: number;
  droitsPrincipal: string[];
}) {
  return (
    <section id="equipe" className="scroll-mt-24 rounded-lg border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-encre/10 px-4 py-3">
        <div>
          <h2 className="text-[0.8125rem] font-semibold text-encre">Équipe d’administration</h2>
          <p className="mt-0.5 text-[0.6875rem] text-encre/45">
            Un administrateur principal, {MAX_SOUS_ADMIN} sous-administrateurs maximum.
            Les modérateurs n’ont jamais accès aux finances ni à la configuration.
          </p>
        </div>
        <Link
          href="/comptes"
          className="rounded border border-encre/15 px-2.5 py-1.5 text-[0.6875rem] font-semibold text-encre/60 transition-colors hover:bg-sable-100"
        >
          Types de compte
        </Link>
      </div>

      <div className="grid gap-3 p-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-2">
          <div className="rounded-lg bg-marine px-3.5 py-3 text-sable">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[0.75rem] font-semibold">{nomAdmin}</p>
                <p className="mt-0.5 truncate text-[0.625rem] text-sable/60">{email}</p>
              </div>
              <span className="shrink-0 rounded bg-sable/15 px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.06em]">
                Principal
              </span>
            </div>
            <p className="mt-2 text-[0.625rem] text-sable/70">
              {permissionsPrincipal.length} droits : utilisateurs, statuts professionnels,
              réservations, commandes, commissions, paramètres, sécurité, équipe, journal.
            </p>
          </div>

          {sousAdmins.map((membre) => (
            <div key={membre.id} className="rounded-lg border border-encre/10 px-3.5 py-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-[0.75rem] font-semibold text-encre/75">
                  {[membre.prenom, membre.nom].filter(Boolean).join(" ") || "Sous-administrateur"}
                </p>
                <span className="shrink-0 rounded bg-sable-100 px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.06em] text-encre/45">
                  Modérateur
                </span>
              </div>
              <p className="mt-0.5 text-[0.625rem] text-encre/40">
                {permissionsModerateur.length} droits de modération · aucun accès financier
              </p>
            </div>
          ))}

          {Array.from({ length: placesLibres }).map((_, index) => (
            <div key={index} className="rounded-lg border border-dashed border-encre/15 px-3.5 py-2.5">
              <p className="text-[0.75rem] font-medium text-encre/45">
                Place de sous-administrateur libre
              </p>
              <p className="mt-0.5 text-[0.625rem] text-encre/35">
                Nomination par le principal, avec droits de modération uniquement.
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-lg bg-sable-100 p-3.5">
          <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.1em] text-encre/40">
            Droits du principal (non délégables)
          </p>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {droitsPrincipal.map((droit) => (
              <li key={droit} className="flex items-start gap-1.5 text-[0.625rem] leading-relaxed text-encre/55">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ocre" />
                {droit.replace(/_/g, " ")}
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-encre/10 pt-2.5 text-[0.625rem] leading-relaxed text-encre/40">
            Nommer un sous-administrateur se fait depuis Supabase (rôle du profil) ou via
            la migration 0008, qui limite l’équipe à {MAX_SOUS_ADMIN} modérateurs et
            journalise chaque décision.
          </p>
        </div>
      </div>
    </section>
  );
}
