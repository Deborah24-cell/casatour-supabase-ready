import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Créer un compte",
  description:
    "Créez un compte KasaConnect pour réserver, enregistrer des publications, préparer vos carnets de voyage et échanger avec les professionnels.",
};

export default function InscriptionPage() {
  return (
    <section className="container-x py-8 sm:py-12">
      <div className="grid overflow-hidden rounded-3xl border border-encre/10 bg-surface shadow-sm lg:grid-cols-[1fr_1.05fr]">
        <div className="relative hidden min-h-[38rem] lg:block">
          <Image
            src="/images/culture.jpg"
            alt="Célébration villageoise en Casamance"
            fill
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-marine-700/90 via-marine/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-sable">
            <p className="text-[0.625rem] font-bold uppercase tracking-[0.22em] text-ocre-400">
              Rejoindre KasaConnect
            </p>
            <ul className="mt-4 space-y-3 text-[0.8125rem] leading-relaxed text-sable/80">
              {[
                "Réserver auprès de professionnels vérifiés",
                "Enregistrer publications, carnets et albums",
                "Échanger avec les guides et les artisans",
                "Partager vos expériences avec la communauté",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="mt-0.5 shrink-0 text-ocre-400" aria-hidden="true">
                    <path d="M5 12.5l4.2 4.2L19 6.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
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
          <p className="eyebrow mt-6">Créer un compte</p>
          <h1 className="mt-3 font-display text-3xl leading-tight text-vert sm:text-4xl">
            Préparez votre Casamance
          </h1>
          <p className="mt-2 text-[0.8125rem] leading-relaxed text-encre/55">
            L&apos;inscription se fait en quelques champs et ouvre un{" "}
            <strong className="font-semibold text-vert">compte voyageur</strong>. Le profil se
            complète ensuite, à votre rythme. Un statut professionnel pourra être demandé plus tard,
            si vous le souhaitez.
          </p>

          <div className="mt-7">
            <AuthForm mode="inscription" />
          </div>

          <div className="mt-6 grid gap-2 text-[0.6875rem] leading-relaxed text-encre/45 sm:grid-cols-2">
            <p className="rounded-lg bg-sable-100 px-3 py-2">
              Vérification par lien reçu par e-mail.
            </p>
            <p className="rounded-lg bg-sable-100 px-3 py-2">
              Profil public, privé ou par audience, réglable à tout moment.
            </p>
          </div>

          <p className="mt-5 text-center text-[0.6875rem] leading-relaxed text-encre/40">
            Vous proposez déjà une activité ?{" "}
            <Link href="/pro" className="font-semibold text-ocre hover:text-vert">
              Devenir professionnel
            </Link>{" "}
            — guide, établissement ou artisan, après validation.{" "}
            <Link href="/comptes" className="font-semibold text-ocre hover:text-vert">
              Comparer les comptes
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
