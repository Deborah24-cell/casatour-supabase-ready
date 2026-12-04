import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/reset-password-form";

export const metadata: Metadata = {
  title: "Mot de passe oublié",
  description:
    "Recevez un lien pour choisir un nouveau mot de passe KasaConnect, puis reconnectez-vous à votre espace.",
  robots: { index: false, follow: false },
};

export default function MotDePassePage() {
  return (
    <section className="container-x py-10 sm:py-14">
      <div className="mx-auto w-full max-w-lg rounded-3xl border border-encre/10 bg-surface p-6 shadow-sm sm:p-9">
        <Link
          href="/connexion"
          className="inline-flex items-center gap-1.5 text-[0.6875rem] font-semibold text-encre/45 transition hover:text-vert"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M19 12H5M11 6l-6 6 6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Retour à la connexion
        </Link>
        <p className="eyebrow mt-6">Accès au compte</p>
        <h1 className="mt-3 font-display text-3xl leading-tight text-vert">
          Réinitialiser le mot de passe
        </h1>
        <p className="mt-2 text-[0.8125rem] leading-relaxed text-encre/55">
          Saisissez l’adresse e-mail de votre compte : vous recevrez un lien pour choisir un nouveau
          mot de passe. Aucun mot de passe n’est envoyé par e-mail.
        </p>

        <div className="mt-7">
          <ResetPasswordForm />
        </div>

        <p className="mt-6 rounded-lg bg-sable-100 px-3 py-2 text-center text-[0.625rem] leading-relaxed text-encre/45">
          Le lien expire au bout d’une heure. Pensez à vérifier vos courriers indésirables.
        </p>
      </div>
    </section>
  );
}
