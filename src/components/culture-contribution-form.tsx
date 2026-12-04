"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/browser";

type Categorie = { id: string; name: string };

export function CultureContributionForm({ categories }: { categories: Categorie[] }) {
  const supabase = useMemo(() => createClient(), []);
  const [type, setType] = useState<"contenu" | "evenement">("contenu");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState(false);

  async function envoyer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const donnees = new FormData(form);
    setEnvoi(true);
    setErreur("");

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setErreur("Votre session a expiré. Reconnectez-vous pour proposer un contenu.");
      setEnvoi(false);
      return;
    }

    const titre = String(donnees.get("title") ?? "").trim();
    if (titre.length < 3) {
      setErreur("Le titre doit contenir au moins 3 caractères.");
      setEnvoi(false);
      return;
    }

    if (type === "contenu") {
      const { data, error } = await supabase
        .from("cultural_contents")
        .insert({
          title: titre,
          description: String(donnees.get("description") ?? "").trim() || null,
          content: String(donnees.get("content") ?? "").trim() || null,
          category_id: String(donnees.get("category_id") ?? "") || null,
          territory: String(donnees.get("territory") ?? "").trim() || null,
          locality: String(donnees.get("locality") ?? "").trim() || null,
          community: String(donnees.get("community") ?? "").trim() || null,
          cover_image: String(donnees.get("cover_image") ?? "").trim() || null,
          status: "en_attente",
          author_id: user.id,
        })
        .select("id")
        .single();

      if (error || !data) {
        setErreur(
          "La contribution n’a pas pu être enregistrée. Vérifiez que la migration 0014 est exécutée. " +
            (error?.message ?? ""),
        );
        setEnvoi(false);
        return;
      }

      const lignesSources = String(donnees.get("sources") ?? "")
        .split("\n")
        .map((ligne) => ligne.trim())
        .filter(Boolean);
      if (lignesSources.length > 0) {
        const { error: erreurSources } = await supabase.from("cultural_sources").insert(
          lignesSources.map((ligne) => {
            const [source_title, source_url, author_or_organization] = ligne
              .split("|")
              .map((partie) => partie.trim());
            return {
              content_id: data.id,
              source_title: source_title || "Source",
              source_url: source_url || null,
              author_or_organization: author_or_organization || null,
            };
          }),
        );
        if (erreurSources) {
          setErreur(
            `La fiche est enregistrée en attente, mais ses sources n’ont pas pu être jointes. Ne soumettez pas une seconde fiche; contactez l’administration pour compléter la contribution. ${erreurSources.message}`,
          );
          setEnvoi(false);
          return;
        }
      }
    } else {
      const date = String(donnees.get("start_date") ?? "");
      if (!date) {
        setErreur("La date de début de l’événement est obligatoire.");
        setEnvoi(false);
        return;
      }
      const { error } = await supabase.from("cultural_events").insert({
        title: titre,
        description: String(donnees.get("description") ?? "").trim() || null,
        location: String(donnees.get("location") ?? "").trim() || null,
        territory: String(donnees.get("territory") ?? "").trim() || null,
        category_id: String(donnees.get("category_id") ?? "") || null,
        start_date: date,
        end_date: String(donnees.get("end_date") ?? "") || null,
        start_time: String(donnees.get("start_time") ?? "") || null,
        organizer_name: String(donnees.get("organizer_name") ?? "").trim() || null,
        cover_image: String(donnees.get("cover_image") ?? "").trim() || null,
        conditions: String(donnees.get("conditions") ?? "").trim() || null,
        contact: String(donnees.get("contact") ?? "").trim() || null,
        status: "en_attente",
        organizer_id: user.id,
      });
      if (error) {
        setErreur("L’événement n’a pas pu être proposé. " + error.message);
        setEnvoi(false);
        return;
      }
    }

    form.reset();
    setEnvoi(false);
    setSucces(true);
  }

  if (succes) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <p className="font-display text-xl text-emerald-900">Contribution transmise</p>
        <p className="mx-auto mt-2 max-w-md text-[0.8125rem] leading-relaxed text-emerald-800">
          Votre proposition est en attente de validation. Elle ne sera publiée qu’après relecture
          des sources et des autorisations par l’administration Culture.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Link href="/culture" className="btn btn-primary !py-2 !text-[0.75rem]">
            Retour à la rubrique
          </Link>
          <button
            type="button"
            onClick={() => setSucces(false)}
            className="btn btn-ghost !py-2 !text-[0.75rem]"
          >
            Proposer un autre contenu
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} className="space-y-3 rounded-2xl border border-encre/10 bg-surface p-5">
      <div className="flex gap-1.5 rounded-full border border-encre/12 p-1">
        {(
          [
            { cle: "contenu", label: "Fiche culturelle" },
            { cle: "evenement", label: "Événement" },
          ] as const
        ).map((item) => (
          <button
            key={item.cle}
            type="button"
            onClick={() => setType(item.cle)}
            className={`flex-1 rounded-full px-3 py-1.5 text-[0.75rem] font-semibold transition ${
              type === item.cle ? "bg-marine text-sable" : "text-encre/55 hover:text-vert"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label className="block">
        <span className="label">Titre *</span>
        <input name="title" required className="field" />
      </label>

      <label className="block">
        <span className="label">Résumé</span>
        <textarea name="description" rows={2} className="field" />
      </label>

      <label className="block">
        <span className="label">{type === "contenu" ? "Texte de la fiche" : "Description détaillée"}</span>
        <textarea
          name="content"
          rows={type === "contenu" ? 7 : 4}
          className="field"
          placeholder={type === "contenu" ? "Séparez les paragraphes par une ligne vide." : undefined}
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="label">Catégorie</span>
          <select name="category_id" className="field">
            <option value="">—</option>
            {categories.map((categorie) => (
              <option key={categorie.id} value={categorie.id}>
                {categorie.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Territoire</span>
          <input name="territory" className="field" placeholder="Basse-Casamance" />
        </label>
        <label className="block">
          <span className="label">Localité</span>
          <input name="locality" className="field" placeholder="Oussouye" />
        </label>
        <label className="block">
          <span className="label">Communauté concernée</span>
          <input name="community" className="field" placeholder="Diola, Mandingue…" />
        </label>
      </div>

      {type === "evenement" && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="label">Date de début *</span>
              <input type="date" name="start_date" required className="field" />
            </label>
            <label className="block">
              <span className="label">Date de fin</span>
              <input type="date" name="end_date" className="field" />
            </label>
            <label className="block">
              <span className="label">Heure</span>
              <input type="time" name="start_time" className="field" />
            </label>
            <label className="block">
              <span className="label">Lieu</span>
              <input name="location" className="field" placeholder="Ziguinchor" />
            </label>
            <label className="block">
              <span className="label">Organisateur</span>
              <input name="organizer_name" className="field" />
            </label>
            <label className="block">
              <span className="label">Contact</span>
              <input name="contact" className="field" />
            </label>
          </div>
          <label className="block">
            <span className="label">Conditions de participation</span>
            <textarea name="conditions" rows={2} className="field" />
          </label>
        </>
      )}

      <label className="block">
        <span className="label">Image de couverture (URL ou /images/…)</span>
        <input name="cover_image" className="field" placeholder="/images/culture.jpg" />
      </label>

      {type === "contenu" && (
        <label className="block">
          <span className="label">Sources (une par ligne : Titre | URL | Organisation)</span>
          <textarea
            name="sources"
            rows={3}
            className="field"
            placeholder="Ouvrage ou article | https://… | Auteur ou institution"
          />
        </label>
      )}

      <p className="rounded-lg bg-sable-50 px-3 py-2.5 text-[0.6875rem] leading-relaxed text-encre/50">
        En envoyant cette contribution, vous confirmez détenir les droits sur les textes et images
        proposés et disposer des autorisations nécessaires. Les contenus concernant des pratiques
        réservées peuvent être refusés.
      </p>

      {erreur && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[0.75rem] text-red-700">
          {erreur}
        </p>
      )}

      <button type="submit" disabled={envoi} className="btn btn-primary w-full">
        {envoi ? "Envoi…" : "Proposer à la validation"}
      </button>
    </form>
  );
}
