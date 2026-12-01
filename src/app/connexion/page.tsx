import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Se connecter",
  description: "Accédez à votre compte CasaTour : réservations, carnets de voyage, messages et espace professionnel.",
};

export default function ConnexionPage() {
  return (
    <section className="container-x py-8 sm:py-12">
      <div className="grid overflow-hidden rounded-3xl border border-encre/10 bg-surface shadow-sm lg:grid-cols-[1fr_1.05fr]">
        <div className="relative hidden min-h-[34rem] lg:block">
          <Image
            src="/images/mangrove.jpg"
            alt="Pirogue dans la mangrove de Casamance"
            fill
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-vert-700/90 via-vert/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-sable">
            <p className="text-[0.625rem] font-bold uppercase tracking-[0.22em] text-ocre-400">
              CasaTour
            </p>
            <p className="mt-3 max-w-sm font-display text-2xl leading-snug">
              « Le voyage commence bien avant la pirogue. »
            </p>
            <p className="mt-3 max-w-sm text-[0.75rem] leading-relaxed text-sable/60">
              Retrouvez vos demandes, vos carnets et vos échanges avec les professionnels du
              territoire.
            </p>
          </div>
        </div>

        <div className="px-6 py-10 sm:px-10 sm:py-12">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold text-encre/45 transition hover:text-vert"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Retour à l&apos;accueil
          </Link>
          <p className="eyebrow mt-6">Espace personnel</p>
          <h1 className="mt-3 font-display text-3xl leading-tight text-vert sm:text-4xl">
            Bon retour en Casamance
          </h1>
          <p className="mt-2 text-[0.8125rem] leading-relaxed text-encre/55">
            Connectez-vous avec votre e-mail ou votre numéro de téléphone.
          </p>

          <div className="mt-7">
            <AuthForm mode="connexion" />
          </div>

          <div className="mt-6 rounded-xl bg-sable-100 px-4 py-3 text-[0.6875rem] leading-relaxed text-encre/50">
            <p className="font-semibold text-vert">Sécurité</p>
            <p className="mt-1">
              Les sessions sont révocables appareil par appareil. Une connexion inhabituelle peut
              déclencher une vérification supplémentaire, et la double authentification est
              obligatoire pour les administrateurs.
            </p>
          </div>

          <p className="mt-5 text-center text-[0.6875rem] text-encre/40">
            Vous êtes professionnel ?{" "}
            <Link href="/pro" className="font-semibold text-ocre hover:text-vert">
              Demander un statut vérifié
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
