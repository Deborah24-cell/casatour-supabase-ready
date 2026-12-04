"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/browser";

type Categorie = { id: string; name: string; slug: string };

type Contenu = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  cover_image: string | null;
  territory: string | null;
  locality: string | null;
  community: string | null;
  status: string;
  published_at: string | null;
  created_at: string;
  author_id: string | null;
  category_id: string | null;
};

type Evenement = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  location: string | null;
  territory: string | null;
  start_date: string;
  end_date: string | null;
  start_time: string | null;
  organizer_name: string | null;
  cover_image: string | null;
  conditions: string | null;
  contact: string | null;
  status: string;
  created_at: string;
  category_id: string | null;
};

const statuts = [
  { cle: "brouillon", label: "Brouillon" },
  { cle: "en_attente", label: "En attente de validation" },
  { cle: "publie", label: "Publié" },
  { cle: "archive", label: "Archivé" },
];

function badgeStatut(statut: string) {
  switch (statut) {
    case "publie":
      return "bg-emerald-100 text-emerald-800";
    case "en_attente":
      return "bg-amber-100 text-amber-800";
    case "archive":
      return "bg-encre/10 text-encre/50";
    default:
      return "bg-sable-200 text-encre/60";
  }
}

function labelStatut(statut: string) {
  return statuts.find((item) => item.cle === statut)?.label ?? statut;
}

export function AdminCulture() {
  const supabase = useMemo(() => createClient(), []);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [contenus, setContenus] = useState<Contenu[]>([]);
  const [evenements, setEvenements] = useState<Evenement[]>([]);
  const [onglet, setOnglet] = useState<"contenus" | "evenements" | "contributions" | "categories">("contenus");
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setChargement(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setUserId(user?.id ?? null);

    const [categoriesResult, contenusResult, evenementsResult] = await Promise.all([
      supabase.from("cultural_categories").select("id, name, slug").order("ordre"),
      supabase
        .from("cultural_contents")
        .select(
          "id, title, slug, description, content, cover_image, territory, locality, community, status, published_at, created_at, author_id, category_id",
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("cultural_events")
        .select(
          "id, title, slug, description, location, territory, start_date, end_date, start_time, organizer_name, cover_image, conditions, contact, status, created_at, category_id",
        )
        .order("start_date", { ascending: true }),
    ]);

    if (categoriesResult.error || contenusResult.error || evenementsResult.error) {
      setErreur(
        "Les tables Culture sont indisponibles. Exécutez la migration 0014 dans Supabase avant d’utiliser cet espace.",
      );
    } else {
      setErreur("");
    }
    setCategories((categoriesResult.data ?? []) as Categorie[]);
    setContenus((contenusResult.data ?? []) as Contenu[]);
    setEvenements((evenementsResult.data ?? []) as Evenement[]);
    setChargement(false);
  }, [supabase]);

  useEffect(() => {
    void charger();
  }, [charger]);

  async function creerContenu(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const donnees = new FormData(form);
    const titre = String(donnees.get("title") ?? "").trim();
    if (titre.length < 3) {
      setErreur("Le titre doit contenir au moins 3 caractères.");
      return;
    }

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
        status: String(donnees.get("status") ?? "brouillon"),
        author_id: userId,
      })
      .select("id")
      .single();

    if (error || !data) {
      setErreur("Le contenu n’a pas pu être enregistré. " + (error?.message ?? ""));
      return;
    }

    const sources = String(donnees.get("sources") ?? "")
      .split("\n")
      .map((ligne) => ligne.trim())
      .filter(Boolean);
    let erreurAssociations = "";
    if (sources.length > 0) {
      const { error: erreurSources } = await supabase.from("cultural_sources").insert(
        sources.map((ligne) => {
          const [source_title, source_url, author_or_organization] = ligne.split("|").map((partie) => partie.trim());
          return {
            content_id: data.id,
            source_title: source_title || "Source",
            source_url: source_url || null,
            author_or_organization: author_or_organization || null,
          };
        }),
      );
      if (erreurSources) erreurAssociations += ` Sources : ${erreurSources.message}`;
    }

    const medias = String(donnees.get("medias") ?? "")
      .split("\n")
      .map((ligne) => ligne.trim())
      .filter(Boolean);
    if (medias.length > 0) {
      const { error: erreurMedias } = await supabase.from("cultural_media").insert(
        medias.map((ligne) => {
          const [type, url] = ligne.split("|").map((partie) => partie.trim());
          const mediaType = ["image", "video", "audio", "document"].includes(type) ? type : "image";
          const mediaUrl = url || type;
          return { content_id: data.id, media_type: mediaType, media_url: mediaUrl };
        }),
      );
      if (erreurMedias) erreurAssociations += ` Médias : ${erreurMedias.message}`;
    }

    form.reset();
    setErreur(erreurAssociations
      ? `Le contenu est enregistré, mais des sources ou médias n’ont pas pu être joints. Vérifiez les associations avant publication.${erreurAssociations}`
      : "");
    setMessage(erreurAssociations ? "" : "Contenu enregistré.");
    await charger();
  }

  async function creerEvenement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const donnees = new FormData(form);
    const titre = String(donnees.get("title") ?? "").trim();
    const date = String(donnees.get("start_date") ?? "");
    if (titre.length < 3 || !date) {
      setErreur("Le titre et la date de début sont obligatoires.");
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
      status: String(donnees.get("status") ?? "brouillon"),
      organizer_id: userId,
    });

    if (error) {
      setErreur("L’événement n’a pas pu être enregistré. " + error.message);
      return;
    }

    form.reset();
    setErreur("");
    setMessage("Événement enregistré.");
    await charger();
  }

  async function changerStatut(table: "cultural_contents" | "cultural_events", id: string, statut: string) {
    const { error } = await supabase.from(table).update({ status: statut }).eq("id", id);
    if (error) {
      setErreur("Le statut n’a pas pu être modifié. " + error.message);
      return;
    }
    setMessage("Statut mis à jour.");
    await charger();
  }

  async function supprimer(table: "cultural_contents" | "cultural_events", id: string) {
    if (!window.confirm("Supprimer définitivement cet élément ?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      setErreur("La suppression a échoué. " + error.message);
      return;
    }
    setMessage("Élément supprimé.");
    await charger();
  }

  async function creerCategorie(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const donnees = new FormData(form);
    const name = String(donnees.get("name") ?? "").trim();
    const slug = String(donnees.get("slug") ?? "").trim();
    if (!name || !slug) {
      setErreur("Le nom et le slug de la catégorie sont obligatoires.");
      return;
    }
    const { error } = await supabase.from("cultural_categories").insert({
      name,
      slug,
      description: String(donnees.get("description") ?? "").trim() || null,
      ordre: Number(donnees.get("ordre") ?? 0) || 0,
    });
    if (error) {
      setErreur("La catégorie n’a pas pu être créée. " + error.message);
      return;
    }
    form.reset();
    setMessage("Catégorie créée.");
    await charger();
  }

  const contributions = [
    ...contenus.filter((contenu) => contenu.status === "en_attente").map((contenu) => ({ type: "contenu" as const, item: contenu })),
    ...evenements.filter((evenement) => evenement.status === "en_attente").map((evenement) => ({ type: "evenement" as const, item: evenement })),
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ocre">Contenu</p>
          <h1 className="mt-1 font-display text-2xl text-vert">Rubrique Culture</h1>
          <p className="mt-1 text-[0.8rem] text-encre/55">
            Fiches, événements, sources et contributions. Toute publication est contrôlée avant
            d’apparaître sur la page publique.
          </p>
        </div>
        <Link href="/culture" className="btn btn-ghost !py-2 !text-[0.72rem]">
          Voir la page publique
        </Link>
      </div>

      {erreur && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[0.75rem] text-red-700">
          {erreur}
        </p>
      )}
      {message && !erreur && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[0.75rem] text-emerald-800">
          {message}
        </p>
      )}

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-encre/10 bg-surface p-1.5">
        {(
          [
            { cle: "contenus", label: `Contenus (${contenus.length})` },
            { cle: "evenements", label: `Événements (${evenements.length})` },
            { cle: "contributions", label: `Contributions (${contributions.length})` },
            { cle: "categories", label: "Catégories" },
          ] as const
        ).map((item) => (
          <button
            key={item.cle}
            type="button"
            onClick={() => setOnglet(item.cle)}
            className={`rounded-lg px-3 py-2 text-[0.72rem] font-semibold transition ${
              onglet === item.cle ? "bg-marine text-sable" : "text-encre/55 hover:bg-sable-100 hover:text-vert"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {chargement ? (
        <p className="rounded-xl border border-encre/10 bg-surface px-4 py-8 text-center text-[0.8rem] text-encre/45">
          Chargement…
        </p>
      ) : (
        <>
          {onglet === "contenus" && (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-start">
              <ListeContenus contenus={contenus} categories={categories} onChange={changerStatut} onDelete={supprimer} />
              <details className="rounded-xl border border-encre/10 bg-surface p-4">
                <summary className="cursor-pointer text-[0.8rem] font-bold text-vert">Ajouter un contenu</summary>
                <form onSubmit={creerContenu} className="mt-3 space-y-2.5">
                  <Champ label="Titre *"><input name="title" required className="field !py-2 !text-[0.78rem]" /></Champ>
                  <Champ label="Résumé"><textarea name="description" rows={2} className="field !py-2 !text-[0.78rem]" /></Champ>
                  <Champ label="Texte complet"><textarea name="content" rows={6} className="field !py-2 !text-[0.78rem]" placeholder="Séparez les paragraphes par une ligne vide." /></Champ>
                  <div className="grid grid-cols-2 gap-2">
                    <Champ label="Catégorie">
                      <select name="category_id" className="field !py-2 !text-[0.78rem]">
                        <option value="">—</option>
                        {categories.map((categorie) => (
                          <option key={categorie.id} value={categorie.id}>{categorie.name}</option>
                        ))}
                      </select>
                    </Champ>
                    <Champ label="Statut">
                      <select name="status" defaultValue="brouillon" className="field !py-2 !text-[0.78rem]">
                        {statuts.map((statut) => (
                          <option key={statut.cle} value={statut.cle}>{statut.label}</option>
                        ))}
                      </select>
                    </Champ>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Champ label="Territoire"><input name="territory" className="field !py-2 !text-[0.78rem]" placeholder="Basse-Casamance" /></Champ>
                    <Champ label="Localité"><input name="locality" className="field !py-2 !text-[0.78rem]" placeholder="Oussouye" /></Champ>
                  </div>
                  <Champ label="Communauté"><input name="community" className="field !py-2 !text-[0.78rem]" placeholder="Diola, Mandingue…" /></Champ>
                  <Champ label="Image de couverture (URL ou /images/…)"><input name="cover_image" className="field !py-2 !text-[0.78rem]" placeholder="/images/culture.jpg" /></Champ>
                  <Champ label="Sources (une par ligne : Titre | URL | Organisation)">
                    <textarea name="sources" rows={2} className="field !py-2 !text-[0.72rem]" placeholder="Ouvrage | https://… | Auteur" />
                  </Champ>
                  <Champ label="Médias (une par ligne : image|URL ou video|URL)">
                    <textarea name="medias" rows={2} className="field !py-2 !text-[0.72rem]" placeholder="image|https://…" />
                  </Champ>
                  <button type="submit" className="btn btn-primary w-full !py-2 !text-[0.75rem]">Enregistrer le contenu</button>
                </form>
              </details>
            </div>
          )}

          {onglet === "evenements" && (
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-start">
              <ListeEvenements evenements={evenements} onChange={changerStatut} onDelete={supprimer} />
              <details className="rounded-xl border border-encre/10 bg-surface p-4">
                <summary className="cursor-pointer text-[0.8rem] font-bold text-vert">Ajouter un événement</summary>
                <form onSubmit={creerEvenement} className="mt-3 space-y-2.5">
                  <Champ label="Titre *"><input name="title" required className="field !py-2 !text-[0.78rem]" /></Champ>
                  <Champ label="Description"><textarea name="description" rows={4} className="field !py-2 !text-[0.78rem]" /></Champ>
                  <div className="grid grid-cols-2 gap-2">
                    <Champ label="Début *"><input type="date" name="start_date" required className="field !py-2 !text-[0.78rem]" /></Champ>
                    <Champ label="Fin"><input type="date" name="end_date" className="field !py-2 !text-[0.78rem]" /></Champ>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Champ label="Heure"><input type="time" name="start_time" className="field !py-2 !text-[0.78rem]" /></Champ>
                    <Champ label="Catégorie">
                      <select name="category_id" className="field !py-2 !text-[0.78rem]">
                        <option value="">—</option>
                        {categories.map((categorie) => (
                          <option key={categorie.id} value={categorie.id}>{categorie.name}</option>
                        ))}
                      </select>
                    </Champ>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Champ label="Lieu"><input name="location" className="field !py-2 !text-[0.78rem]" placeholder="Ziguinchor" /></Champ>
                    <Champ label="Territoire"><input name="territory" className="field !py-2 !text-[0.78rem]" /></Champ>
                  </div>
                  <Champ label="Organisateur"><input name="organizer_name" className="field !py-2 !text-[0.78rem]" /></Champ>
                  <Champ label="Image de couverture"><input name="cover_image" className="field !py-2 !text-[0.78rem]" placeholder="/images/culture.jpg" /></Champ>
                  <Champ label="Conditions de participation"><textarea name="conditions" rows={2} className="field !py-2 !text-[0.78rem]" /></Champ>
                  <Champ label="Contact"><input name="contact" className="field !py-2 !text-[0.78rem]" /></Champ>
                  <Champ label="Statut">
                    <select name="status" defaultValue="brouillon" className="field !py-2 !text-[0.78rem]">
                      {statuts.map((statut) => (
                        <option key={statut.cle} value={statut.cle}>{statut.label}</option>
                      ))}
                    </select>
                  </Champ>
                  <button type="submit" className="btn btn-primary w-full !py-2 !text-[0.75rem]">Enregistrer l’événement</button>
                </form>
              </details>
            </div>
          )}

          {onglet === "contributions" && (
            <section className="overflow-hidden rounded-xl border border-encre/10 bg-surface">
              <div className="border-b border-encre/10 px-4 py-3">
                <h2 className="text-[0.8rem] font-bold text-vert">Contributions en attente de validation</h2>
                <p className="mt-0.5 text-[0.68rem] text-encre/45">
                  Relisez les sources et les autorisations avant de publier. Une contribution peut
                  être archivée si elle n’est pas conforme.
                </p>
              </div>
              {contributions.length === 0 ? (
                <p className="px-4 py-8 text-center text-[0.75rem] text-encre/45">Aucune contribution en attente.</p>
              ) : (
                <ul className="divide-y divide-encre/8">
                  {contributions.map(({ type, item }) => (
                    <li key={`${type}-${item.id}`} className="flex flex-wrap items-center gap-3 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-[0.78rem] font-semibold text-vert">{item.title}</p>
                        <p className="text-[0.62rem] text-encre/45">
                          {type === "contenu" ? "Fiche culturelle" : "Événement"} · {new Date(item.created_at).toLocaleDateString("fr-FR")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void changerStatut(type === "contenu" ? "cultural_contents" : "cultural_events", item.id, "publie")}
                        className="rounded-full bg-emerald-600 px-3 py-1.5 text-[0.62rem] font-semibold text-white"
                      >
                        Publier
                      </button>
                      <button
                        type="button"
                        onClick={() => void changerStatut(type === "contenu" ? "cultural_contents" : "cultural_events", item.id, "archive")}
                        className="rounded-full border border-encre/15 px-3 py-1.5 text-[0.62rem] font-semibold text-encre/55"
                      >
                        Archiver
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {onglet === "categories" && (
            <div className="grid gap-4 md:grid-cols-2">
              <section className="overflow-hidden rounded-xl border border-encre/10 bg-surface">
                <div className="border-b border-encre/10 px-4 py-3">
                  <h2 className="text-[0.8rem] font-bold text-vert">Catégories culturelles</h2>
                </div>
                <ul className="divide-y divide-encre/8">
                  {categories.map((categorie) => (
                    <li key={categorie.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                      <span className="text-[0.75rem] font-medium text-encre/70">{categorie.name}</span>
                      <code className="text-[0.6rem] text-encre/35">{categorie.slug}</code>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="rounded-xl border border-encre/10 bg-surface p-4">
                <h2 className="text-[0.8rem] font-bold text-vert">Ajouter une catégorie</h2>
                <form onSubmit={creerCategorie} className="mt-3 space-y-2.5">
                  <Champ label="Nom *"><input name="name" required className="field !py-2 !text-[0.78rem]" /></Champ>
                  <Champ label="Slug *"><input name="slug" required className="field !py-2 !text-[0.78rem]" placeholder="nouvelles-traditions" /></Champ>
                  <Champ label="Description"><textarea name="description" rows={2} className="field !py-2 !text-[0.78rem]" /></Champ>
                  <Champ label="Ordre"><input type="number" name="ordre" defaultValue={90} className="field !py-2 !text-[0.78rem]" /></Champ>
                  <button type="submit" className="btn btn-primary w-full !py-2 !text-[0.75rem]">Créer la catégorie</button>
                </form>
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Champ({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label !mb-1 !text-[0.62rem]">{label}</span>
      {children}
    </label>
  );
}

function ListeContenus({
  contenus,
  categories,
  onChange,
  onDelete,
}: {
  contenus: Contenu[];
  categories: Categorie[];
  onChange: (table: "cultural_contents", id: string, statut: string) => Promise<void>;
  onDelete: (table: "cultural_contents", id: string) => Promise<void>;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-encre/10 bg-surface">
      <div className="border-b border-encre/10 px-4 py-3">
        <h2 className="text-[0.8rem] font-bold text-vert">Fiches culturelles</h2>
      </div>
      {contenus.length === 0 ? (
        <p className="px-4 py-8 text-center text-[0.75rem] text-encre/45">Aucun contenu enregistré.</p>
      ) : (
        <ul className="divide-y divide-encre/8">
          {contenus.map((contenu) => (
            <li key={contenu.id} className="px-4 py-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[0.78rem] font-semibold text-vert">{contenu.title}</p>
                  <p className="mt-0.5 text-[0.62rem] text-encre/40">
                    {categories.find((categorie) => categorie.id === contenu.category_id)?.name ?? "Sans catégorie"}
                    {contenu.locality ? ` · ${contenu.locality}` : ""}
                    {contenu.published_at ? ` · ${new Date(contenu.published_at).toLocaleDateString("fr-FR")}` : ""}
                  </p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-wide ${badgeStatut(contenu.status)}`}>
                  {labelStatut(contenu.status)}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <select
                  value={contenu.status}
                  onChange={(event) => void onChange("cultural_contents", contenu.id, event.target.value)}
                  aria-label={`Statut de ${contenu.title}`}
                  className="field !w-auto !py-1 !text-[0.62rem]"
                >
                  {statuts.map((statut) => (
                    <option key={statut.cle} value={statut.cle}>{statut.label}</option>
                  ))}
                </select>
                {contenu.status === "publie" && (
                  <Link href={`/culture/${contenu.slug}`} className="text-[0.62rem] font-semibold text-ocre hover:text-vert" target="_blank" rel="noreferrer">
                    Voir la fiche
                  </Link>
                )}
                <button type="button" onClick={() => void onDelete("cultural_contents", contenu.id)} className="text-[0.62rem] text-encre/40 underline underline-offset-2 hover:text-red-700">
                  Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ListeEvenements({
  evenements,
  onChange,
  onDelete,
}: {
  evenements: Evenement[];
  onChange: (table: "cultural_events", id: string, statut: string) => Promise<void>;
  onDelete: (table: "cultural_events", id: string) => Promise<void>;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-encre/10 bg-surface">
      <div className="border-b border-encre/10 px-4 py-3">
        <h2 className="text-[0.8rem] font-bold text-vert">Agenda culturel</h2>
      </div>
      {evenements.length === 0 ? (
        <p className="px-4 py-8 text-center text-[0.75rem] text-encre/45">Aucun événement enregistré.</p>
      ) : (
        <ul className="divide-y divide-encre/8">
          {evenements.map((evenement) => (
            <li key={evenement.id} className="px-4 py-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[0.78rem] font-semibold text-vert">{evenement.title}</p>
                  <p className="mt-0.5 text-[0.62rem] text-encre/40">
                    {new Date(`${evenement.start_date}T12:00:00`).toLocaleDateString("fr-FR")}
                    {evenement.location ? ` · ${evenement.location}` : ""}
                    {evenement.organizer_name ? ` · ${evenement.organizer_name}` : ""}
                  </p>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-wide ${badgeStatut(evenement.status)}`}>
                  {labelStatut(evenement.status)}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <select
                  value={evenement.status}
                  onChange={(event) => void onChange("cultural_events", evenement.id, event.target.value)}
                  aria-label={`Statut de ${evenement.title}`}
                  className="field !w-auto !py-1 !text-[0.62rem]"
                >
                  {statuts.map((statut) => (
                    <option key={statut.cle} value={statut.cle}>{statut.label}</option>
                  ))}
                </select>
                {evenement.status === "publie" && (
                  <Link href={`/culture/evenements/${evenement.slug}`} target="_blank" rel="noreferrer" className="text-[0.62rem] font-semibold text-ocre hover:text-vert">
                    Voir la fiche
                  </Link>
                )}
                <button type="button" onClick={() => void onDelete("cultural_events", evenement.id)} className="text-[0.62rem] text-encre/40 underline underline-offset-2 hover:text-red-700">
                  Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
