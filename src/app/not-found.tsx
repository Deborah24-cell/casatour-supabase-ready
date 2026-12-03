import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x py-16 sm:py-24">
      <div className="mx-auto max-w-xl rounded-3xl border border-encre/10 bg-surface p-8 text-center shadow-sm">
        <p className="eyebrow">Erreur 404</p>
        <h1 className="mt-3 font-display text-3xl leading-tight text-vert">
          Cette page n’existe pas
        </h1>
        <p className="mt-3 text-[0.8125rem] leading-relaxed text-encre/55">
          Le lien est peut-être ancien, ou l’adresse mal orthographiée. Voici quelques points de
          départ pour retrouver votre chemin.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {[
            ["Destinations", "/destinations"],
            ["Guides", "/guides"],
            ["Boutique", "/boutique"],
            ["Centre d’aide", "/aide"],
          ].map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="rounded-full border border-encre/12 px-3.5 py-1.5 text-[0.75rem] font-semibold text-encre/60 transition hover:border-vert/40 hover:text-vert"
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="mt-6">
          <Link href="/" className="btn btn-primary">
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </section>
  );
}
