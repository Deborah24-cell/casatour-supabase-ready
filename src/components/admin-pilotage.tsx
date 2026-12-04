import { signalements } from "@/lib/content";
import { fcfa } from "@/lib/data";

const gravites: Record<string, string> = {
  Élevée: "bg-red-50 text-red-700",
  Moyenne: "bg-ocre-100 text-ocre",
  Faible: "bg-sable-100 text-encre/50",
};

export type EntreeJournal = {
  id: string;
  action: string;
  detail: string | null;
  actor_id: string | null;
  created_at: string;
};

export type Commission = {
  id: string;
  categorie: string;
  taux: number | string;
};

export function AdminPilotage({
  journal,
  commissions,
}: {
  journal: EntreeJournal[];
  commissions: Commission[];
}) {
  return (
    <>
      <div className="grid gap-4 2xl:grid-cols-2 2xl:items-start">
        <section id="moderation" className="min-w-0 scroll-mt-24 rounded-lg border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center justify-between gap-2 border-b border-encre/10 px-4 py-3">
            <h2 className="text-[0.8125rem] font-semibold text-encre">Modération</h2>
            <span className="rounded bg-sable-100 px-2 py-0.5 text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-encre/40">
              Démonstration
            </span>
          </div>
          <ul className="divide-y divide-encre/8 px-4">
            {signalements.map((signalement) => (
              <li key={signalement.id} className="py-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[0.75rem] font-medium leading-snug text-encre/80">
                    {signalement.cible}
                  </p>
                  <span className={`shrink-0 rounded px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.06em] ${gravites[signalement.gravite]}`}>
                    {signalement.gravite}
                  </span>
                </div>
                <p className="mt-1 text-[0.6875rem] leading-relaxed text-encre/50">
                  {signalement.motif}
                </p>
                <p className="mt-1.5 flex items-center justify-between text-[0.5625rem] text-encre/35">
                  <span>{signalement.id} · {signalement.date}</span>
                  <span className="font-medium text-encre/45">{signalement.etat}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section id="journal" className="min-w-0 scroll-mt-24 rounded-lg border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center justify-between gap-2 border-b border-encre/10 px-4 py-3">
            <h2 className="text-[0.8125rem] font-semibold text-encre">Journal d’activité</h2>
            <span className="rounded bg-sable-100 px-2 py-0.5 text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-encre/40">
              Supabase
            </span>
          </div>
          <ul className="divide-y divide-encre/8 px-4">
            {journal.length === 0 ? (
              <li className="py-4 text-[0.6875rem] text-encre/45">Aucune action administrateur enregistrée pour le moment.</li>
            ) : journal.map((entree) => (
              <li key={entree.id} className="flex items-start gap-3 py-2.5 text-[0.6875rem]">
                <span className="w-10 shrink-0 pt-0.5 text-[0.625rem] text-encre/35">
                  {new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(entree.created_at))}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-encre/75">{entree.action}</p>
                  <p className="mt-0.5 truncate text-encre/50">{entree.detail}</p>
                </div>
                <span className="shrink-0 rounded bg-sable-100 px-1.5 py-0.5 text-[0.5625rem] text-encre/45">
                  {entree.actor_id ? entree.actor_id.slice(0, 8) : "système"}
                </span>
              </li>
            ))}
          </ul>
          <p className="border-t border-encre/10 px-4 py-3 text-[0.625rem] leading-relaxed text-encre/40">
            Les changements réalisés depuis les espaces administratifs sont enregistrés dans Supabase.
          </p>
        </section>
      </div>

      <section id="commissions" className="scroll-mt-24 rounded-lg border border-encre/10 bg-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-encre/10 px-4 py-3">
          <div>
            <h2 className="text-[0.8125rem] font-semibold text-encre">Commissions par catégorie</h2>
            <p className="mt-0.5 text-[0.6875rem] text-encre/45">
              Taux actifs enregistrés dans Supabase.
            </p>
          </div>
          <span className="rounded bg-sable-100 px-2 py-0.5 text-[0.5625rem] font-semibold uppercase tracking-[0.08em] text-encre/40">
            Supabase
          </span>
        </div>
        <table className="w-full border-collapse text-left text-[0.75rem]">
          <thead>
            <tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-[0.1em] text-encre/40">
              <th className="px-4 py-2.5 font-semibold">Catégorie</th>
              <th className="px-4 py-2.5 text-right font-semibold">Taux KasaConnect</th>
            </tr>
          </thead>
          <tbody>
            {commissions.map((c) => (
              <tr key={c.categorie} className="border-b border-encre/8 last:border-0">
                <td className="px-4 py-2.5 text-encre/65">{c.categorie}</td>
                <td className="px-4 py-2.5 text-right font-semibold text-encre/80">{Number(c.taux).toLocaleString("fr-FR")} %</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-encre/10 px-4 py-3">
          <p className="text-[0.625rem] text-encre/40">
            Exemple guide : {fcfa(50000)} → taux lu depuis Supabase
          </p>
          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded border border-encre/15 px-2.5 py-1.5 text-[0.6875rem] font-semibold text-encre/40"
          >
            Modification depuis Supabase
          </button>
        </div>
      </section>
    </>
  );
}
