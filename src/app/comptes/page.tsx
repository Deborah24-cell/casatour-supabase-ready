import type { Metadata } from "next";
import Link from "next/link";
import {
  MAX_SOUS_ADMIN,
  permissions,
  permissionsModerateur,
  permissionsPrincipal,
  listePermissions,
  ordreStatutsPro,
  statutsPro,
} from "@/lib/roles";
import {
  etapesCompte,
  fichesComptes,
  interfacesCompte,
  interditsModerateur,
  reglesCompte,
} from "@/lib/comptes-contenu";

export const metadata: Metadata = {
  title: "Comptes et interfaces",
  description:
    "Les types de compte KasaConnect : voyageur, guide, établissement, artisan, administrateur principal et modérateurs. Parcours d'inscription, validation des statuts professionnels et droits de chaque interface.",
};

function Coche({ className = "" }: { className?: string }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5 12.5l4.2 4.2L19 6.8"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ComptesPage() {
  return (
    <>
      <section className="bg-marine py-14 text-sable sm:py-16">
        <div className="container-x">
          <nav aria-label="Fil d'Ariane" className="text-[0.6875rem] text-sable/50">
            <Link href="/communaute" className="hover:text-sable">
              Accueil
            </Link>
            <span className="px-2">/</span>
            <span className="text-sable/80">Comptes et interfaces</span>
          </nav>
          <div className="mt-5 max-w-3xl">
            <p className="eyebrow eyebrow-light">Types de compte</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Un compte voyageur d&apos;abord. Professionnel ensuite, si vous le souhaitez.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-sable/70 sm:text-[0.9375rem]">
              KasaConnect distingue six types de compte : voyageur, guide touristique, gérant
              d&apos;établissement, artisan, administrateur principal et modérateurs. Chacun dispose de
              son interface, de ses modules et de ses droits. Aucun statut professionnel n&apos;est
              accordé automatiquement.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/inscription" className="btn btn-primary">
                Créer un compte voyageur
              </Link>
              <Link href="/pro" className="btn border border-sable/25 text-sable hover:bg-sable/10">
                Demander un statut professionnel
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x mt-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {etapesCompte.map((etape, index) => (
            <article
              key={etape.titre}
              className="flex flex-col rounded-2xl border border-encre/10 bg-surface p-5"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ocre-100 font-display text-[0.6875rem] font-semibold text-ocre">
                {index + 1}
              </span>
              <h2 className="mt-3 font-display text-lg leading-tight text-vert">{etape.titre}</h2>
              <p className="mt-2 flex-1 text-[0.75rem] leading-relaxed text-encre/55">
                {etape.texte}
              </p>
              <p className="mt-3 border-t border-encre/8 pt-3 text-[0.625rem] leading-relaxed text-encre/40">
                {etape.detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="container-x mt-14">
        <div className="max-w-2xl">
          <p className="eyebrow">Les acteurs</p>
          <h2 className="mt-2 font-display text-3xl leading-tight text-vert">
            Ce que chaque type de compte peut faire
          </h2>
          <p className="mt-2 text-[0.8125rem] leading-relaxed text-encre/55">
            Les droits ci-dessous sont ceux du cahier des charges. Ils sont appliqués côté serveur :
            masquer un lien ne suffit jamais à ouvrir un espace.
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {fichesComptes.map((compte) => (
            <article
              key={compte.role}
              className={`flex flex-col rounded-2xl border bg-surface p-5 ${compte.couleur}`}
            >
              <h3 className="font-display text-xl leading-tight text-vert">{compte.role}</h3>
              <p className="mt-2 text-[0.75rem] leading-relaxed text-encre/55">{compte.resume}</p>
              <ul className="mt-3.5 flex-1 space-y-1.5">
                {compte.capacites.map((capacite) => (
                  <li
                    key={capacite}
                    className="flex items-start gap-2 text-[0.6875rem] leading-relaxed text-encre/60"
                  >
                    <Coche className="mt-0.5 shrink-0 text-ocre" />
                    <span>{capacite}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={compte.lien}
                className="mt-4 inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold text-vert hover:text-ocre"
              >
                Voir l&apos;interface
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M5 12h14M13 6l6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="container-x mt-14">
        <div className="rounded-3xl border border-encre/10 bg-surface p-5 sm:p-7">
          <p className="eyebrow">Interfaces</p>
          <h2 className="mt-2 font-display text-2xl leading-tight text-vert">
            Quatre espaces, quatre niveaux d&apos;accès
          </h2>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[52rem] border-collapse text-left text-[0.75rem]">
              <thead>
                <tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-[0.12em] text-encre/40">
                  <th className="px-3 py-2.5 font-semibold">Espace</th>
                  <th className="px-3 py-2.5 font-semibold">Qui y entre</th>
                  <th className="px-3 py-2.5 font-semibold">Sections visibles</th>
                  <th className="px-3 py-2.5 font-semibold">Actions autorisées</th>
                </tr>
              </thead>
              <tbody>
                {interfacesCompte.map((ligne) => (
                  <tr key={ligne.espace} className="border-b border-encre/8 last:border-0">
                    <td className="px-3 py-3 align-top font-semibold text-vert">{ligne.espace}</td>
                    <td className="px-3 py-3 align-top text-[0.6875rem] text-encre/55">
                      {ligne.acces}
                    </td>
                    <td className="px-3 py-3 align-top text-[0.6875rem] leading-relaxed text-encre/55">
                      {ligne.sections}
                    </td>
                    <td className="px-3 py-3 align-top text-[0.6875rem] leading-relaxed text-encre/55">
                      {ligne.actions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="container-x mt-14">
        <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr] lg:items-start">
          <div className="rounded-3xl border border-encre/10 bg-surface p-5 sm:p-7">
            <p className="eyebrow">Administration</p>
            <h2 className="mt-2 font-display text-2xl leading-tight text-vert">
              Un principal, {MAX_SOUS_ADMIN} sous-administrateurs
            </h2>
            <p className="mt-2 text-[0.75rem] leading-relaxed text-encre/55">
              L&apos;administrateur principal détient les droits globaux. Il peut nommer jusqu&apos;à{" "}
              {MAX_SOUS_ADMIN} modérateurs et choisir leurs permissions. Les modérateurs traitent les
              signalements, les publications et les commentaires abusifs ; ils ne disposent jamais
              des droits financiers ou de configuration globale.
            </p>
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between rounded-xl bg-marine px-3.5 py-2.5 text-sable">
                <span className="text-[0.75rem] font-semibold">Administrateur principal</span>
                <span className="text-[0.625rem] uppercase tracking-[0.1em] text-sable/60">
                  {permissionsPrincipal.length} droits
                </span>
              </div>
              {Array.from({ length: MAX_SOUS_ADMIN }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-xl border border-dashed border-encre/15 px-3.5 py-2.5"
                >
                  <span className="text-[0.75rem] font-medium text-encre/60">
                    Sous-administrateur {index + 1}
                  </span>
                  <span className="text-[0.625rem] uppercase tracking-[0.1em] text-encre/35">
                    {permissionsModerateur.length} droits de modération
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-sable-100 px-3.5 py-3">
              <p className="text-[0.625rem] font-semibold uppercase tracking-[0.1em] text-encre/45">
                Un modérateur ne peut pas
              </p>
              <ul className="mt-2 space-y-1">
                {interditsModerateur.map((interdit) => (
                  <li
                    key={interdit}
                    className="flex items-start gap-2 text-[0.6875rem] leading-relaxed text-encre/55"
                  >
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-red-400" />
                    {interdit}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-3xl border border-encre/10 bg-surface p-5 sm:p-7">
            <p className="eyebrow">Matrice des droits</p>
            <h2 className="mt-2 font-display text-2xl leading-tight text-vert">
              Chaque permission, un responsable
            </h2>
            <table className="mt-4 w-full border-collapse text-left text-[0.6875rem]">
              <thead>
                <tr className="border-b border-encre/10 text-[0.5rem] uppercase tracking-[0.1em] text-encre/40">
                  <th className="py-2 pr-2 font-semibold">Permission</th>
                  <th className="px-2 py-2 text-center font-semibold">Principal</th>
                  <th className="py-2 pl-2 text-center font-semibold">Modérateur</th>
                </tr>
              </thead>
              <tbody>
                {listePermissions.map((cle) => (
                  <tr key={cle} className="border-b border-encre/8 last:border-0">
                    <td className="py-2 pr-2 leading-snug text-encre/65">{permissions[cle].label}</td>
                    <td className="px-2 py-2 text-center text-vert">Oui</td>
                    <td className="py-2 pl-2 text-center text-encre/50">
                      {permissionsModerateur.includes(cle) ? "Oui" : "Non"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-[0.625rem] leading-relaxed text-encre/40">
              Les droits d&apos;un modérateur peuvent être restreints davantage par le principal,
              jamais étendus aux finances.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x mt-14">
        <div className="rounded-3xl bg-sauge p-6 sm:p-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <p className="eyebrow">Statuts professionnels</p>
              <h2 className="mt-2 font-display text-2xl leading-tight text-vert">
                Un compte, plusieurs métiers
              </h2>
              <p className="mt-2 text-[0.8125rem] leading-relaxed text-vert-600">
                Chaque statut fait l&apos;objet d&apos;une demande indépendante et d&apos;une décision
                indépendante. Un artisan peut aussi être guide : les deux dossiers coexistent et les
                deux espaces s&apos;ouvrent sur le même compte.
              </p>
              <div className="mt-4 space-y-2">
                {ordreStatutsPro.map((statut) => (
                  <div key={statut} className="rounded-xl bg-surface/80 px-3.5 py-3">
                    <p className="text-[0.75rem] font-semibold text-vert">
                      {statutsPro[statut].label}
                    </p>
                    <p className="mt-1 text-[0.6875rem] leading-relaxed text-vert-600">
                      {statutsPro[statut].resume}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="eyebrow">Règles du compte</p>
              <h2 className="mt-2 font-display text-2xl leading-tight text-vert">
                Ce qui est garanti
              </h2>
              <ul className="mt-3 space-y-2.5">
                {reglesCompte.map((regle) => (
                  <li
                    key={regle}
                    className="flex items-start gap-2 text-[0.75rem] leading-relaxed text-vert-600"
                  >
                    <Coche className="mt-1 shrink-0 text-ocre" />
                    <span>{regle}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x mt-14 mb-4">
        <div className="flex flex-col gap-4 rounded-3xl bg-ocre-100 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="font-display text-2xl text-vert">Vous hésitez sur votre statut ?</h2>
            <p className="mt-1.5 max-w-2xl text-[0.8125rem] leading-relaxed text-encre/60">
              Commencez par un compte voyageur : il donne accès aux réservations, à la boutique, à la
              communauté et à l&apos;assistant. La demande professionnelle peut attendre.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/inscription" className="btn btn-primary">
              Créer mon compte
            </Link>
            <Link href="/aide?cat=Professionnels" className="btn btn-ghost">
              Poser une question
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
