"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Erreur KasaConnect :", error.message, error.digest ?? "");
  }, [error]);

  return (
    <section className="container-x py-16 sm:py-24">
      <div className="mx-auto max-w-xl rounded-3xl border border-encre/10 bg-surface p-8 text-center shadow-sm">
        <p className="eyebrow">Erreur inattendue</p>
        <h1 className="mt-3 font-display text-3xl leading-tight text-vert">
          Cette page n’a pas pu s’afficher
        </h1>
        <p className="mt-3 text-[0.8125rem] leading-relaxed text-encre/55">
          Le problème est de notre côté. Vous pouvez réessayer : si l’erreur persiste, revenez à
          l’accueil ou écrivez-nous depuis le centre d’aide.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={reset} className="btn btn-primary">
            Réessayer
          </button>
          <Link href="/" className="btn btn-ghost">
            Retour à l’accueil
          </Link>
          <Link href="/aide" className="btn btn-ghost">
            Centre d’aide
          </Link>
        </div>
      </div>
    </section>
  );
}
