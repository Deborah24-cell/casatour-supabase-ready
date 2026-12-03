"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/browser";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [etat, setEtat] = useState<"repos" | "envoi" | "ok" | "erreur">("repos");
  const [message, setMessage] = useState("");

  async function soumettre(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const adresse = email.trim().toLowerCase();

    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(adresse)) {
      setEtat("erreur");
      setMessage("Indiquez une adresse e-mail valide.");
      return;
    }

    setEtat("envoi");
    const supabase = createClient();
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email: adresse, source: "pied-de-page" });

    if (error) {
      if (error.code === "23505") {
        setEtat("ok");
        setMessage("Cette adresse est déjà inscrite.");
        return;
      }
      setEtat("erreur");
      setMessage(
        "L’inscription n’a pas pu être enregistrée. Vérifiez que la migration 0004 a été exécutée dans Supabase.",
      );
      return;
    }

    setEtat("ok");
    setMessage("Inscription enregistrée. Merci !");
    setEmail("");
  }

  return (
    <form onSubmit={soumettre} className="mt-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Adresse e-mail
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (etat !== "envoi") {
              setEtat("repos");
              setMessage("");
            }
          }}
          placeholder="votre@email.sn"
          className="min-w-0 flex-1 rounded-lg border border-sable/25 bg-marine-600/40 px-3 py-2 text-[0.75rem] text-sable placeholder:text-sable/40 focus:border-ocre-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={etat === "envoi"}
          className="shrink-0 rounded-lg bg-ocre px-4 py-2 text-[0.75rem] font-semibold text-white transition hover:bg-ocre-600 disabled:opacity-60"
        >
          {etat === "envoi" ? "Inscription…" : "S’inscrire"}
        </button>
      </div>
      {message && (
        <p
          role={etat === "erreur" ? "alert" : "status"}
          className={`mt-2 text-[0.6875rem] leading-relaxed ${
            etat === "erreur" ? "text-red-300" : "text-ocre-400"
          }`}
        >
          {message}
        </p>
      )}
      <p className="mt-2 text-[0.625rem] leading-relaxed text-sable/40">
        Conseils de voyage et actualités du territoire, sans publicité. Désinscription possible à
        tout moment.
      </p>
    </form>
  );
}
