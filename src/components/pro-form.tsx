"use client";

import { DragEvent, FormEvent, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

const metiers = ["Guide touristique", "Établissement touristique", "Artisanat"];
const bucket = "professional-justificatifs";
const maxFileSize = 10 * 1024 * 1024;
const maxFiles = 6;
const acceptedTypes = ["application/pdf", "image/jpeg", "image/png"];
const acceptedExtensions = ".pdf,.jpg,.jpeg,.png";

type FileWithId = { id: string; file: File };

const justificatifs: Record<string, { obligatoires: string[]; facultatifs: string[] }> = {
  "Guide touristique": {
    obligatoires: ["Pièce d’identité"],
    facultatifs: ["Carte professionnelle ou agrément", "Attestation prouvant l’activité"],
  },
  "Établissement touristique": {
    obligatoires: ["Pièce d’identité du responsable", "Document d’enregistrement ou autorisation d’exploitation"],
    facultatifs: ["Photos ou documents de l’établissement"],
  },
  Artisanat: {
    obligatoires: ["Pièce d’identité"],
    facultatifs: ["Document d’enregistrement professionnel", "Photos des créations ou produits"],
  },
};

function tailleLisible(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(bytes >= 1024 * 1024 ? 1 : 2)} Mo`;
}

function nomSecurise(nom: string) {
  return nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
}

export function ProForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [envoye, setEnvoye] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [progression, setProgression] = useState(0);
  const [erreur, setErreur] = useState("");
  const [fichiers, setFichiers] = useState<FileWithId[]>([]);
  const [glisse, setGlisse] = useState(false);
  const [metier, setMetier] = useState(metiers[0]);

  const indications = useMemo(() => justificatifs[metier], [metier]);

  function ajouterFichiers(selection: FileList | File[]) {
    setErreur("");
    const nouveaux = Array.from(selection);
    const invalides = nouveaux.find((file) => !acceptedTypes.includes(file.type));
    if (invalides) {
      setErreur(`${invalides.name} n’est pas accepté. Utilisez uniquement PDF, JPG, JPEG ou PNG.`);
      return;
    }
    const tropLourd = nouveaux.find((file) => file.size > maxFileSize);
    if (tropLourd) {
      setErreur(`${tropLourd.name} dépasse la limite de 10 Mo par fichier.`);
      return;
    }
    setFichiers((actuels) => {
      const disponibles = maxFiles - actuels.length;
      if (nouveaux.length > disponibles) {
        setErreur(`Vous pouvez ajouter ${maxFiles} fichiers maximum.`);
      }
      const uniques = nouveaux.filter((file) => !actuels.some((item) => item.file.name === file.name && item.file.size === file.size));
      return [...actuels, ...uniques.slice(0, disponibles).map((file) => ({ id: crypto.randomUUID(), file }))];
    });
  }

  function retirerFichier(id: string) {
    setFichiers((actuels) => actuels.filter((item) => item.id !== id));
  }

  function deposer(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setGlisse(false);
    if (event.dataTransfer.files.length) ajouterFichiers(event.dataTransfer.files);
  }

  async function soumettre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErreur("");
    const form = new FormData(event.currentTarget);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push(`/connexion?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (!fichiers.length) {
      setErreur("Ajoutez au moins un justificatif, dont votre pièce d’identité.");
      return;
    }

    setChargement(true);
    setProgression(5);
    const { data: candidature, error: candidatureError } = await supabase
      .from("professional_applications")
      .insert({
        user_id: user.id,
        metier,
        nom: String(form.get("nom")),
        ville: String(form.get("ville")),
        email: String(form.get("email")),
        telephone: String(form.get("telephone") ?? "") || null,
        experience: String(form.get("experience")),
      })
      .select("id")
      .single();

    if (candidatureError || !candidature) {
      setChargement(false);
      setErreur("Le dossier n’a pas pu être enregistré. Vérifiez que le schéma Supabase a bien été exécuté.");
      return;
    }

    const chemins: string[] = [];
    try {
      for (let index = 0; index < fichiers.length; index += 1) {
        const item = fichiers[index];
        const chemin = `${user.id}/${candidature.id}/${crypto.randomUUID()}-${nomSecurise(item.file.name)}`;
        const { error: uploadError } = await supabase.storage.from(bucket).upload(chemin, item.file, { contentType: item.file.type, upsert: false });
        if (uploadError) throw new Error(`Téléversement impossible pour ${item.file.name}.`);
        chemins.push(chemin);
        setProgression(Math.round(10 + ((index + 1) / fichiers.length) * 75));
      }

      const { error: metadonneesError } = await supabase.from("professional_application_documents").insert(
        fichiers.map((item, index) => ({
          application_id: candidature.id,
          user_id: user.id,
          storage_path: chemins[index],
          file_name: item.file.name,
          file_size: item.file.size,
          mime_type: item.file.type,
        })),
      );
      if (metadonneesError) throw new Error("Les justificatifs n’ont pas pu être associés au dossier.");

      setProgression(100);
      fetch("/api/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "candidature_pro", clientEmail: String(form.get("email")), clientNom: String(form.get("nom")), metier, ville: String(form.get("ville")) }),
      }).catch(() => {});
      setEnvoye(true);
    } catch (uploadError) {
      if (chemins.length) await supabase.storage.from(bucket).remove(chemins);
      await supabase.from("professional_applications").delete().eq("id", candidature.id);
      setErreur(uploadError instanceof Error ? uploadError.message : "Les fichiers n’ont pas pu être téléversés.");
    } finally {
      setChargement(false);
    }
  }

  if (envoye) return <div className="rounded-2xl bg-sauge p-6"><p className="font-display text-xl text-vert">Dossier enregistré</p><p className="mt-2 text-[0.8125rem] leading-relaxed text-vert-600">Votre demande et vos justificatifs ont bien été déposés. L’administration pourra les examiner depuis son espace sécurisé.</p><button type="button" onClick={() => { setEnvoye(false); setFichiers([]); }} className="mt-4 text-[0.75rem] font-semibold text-vert underline underline-offset-2">Déposer une autre demande</button></div>;

  return (
    <form onSubmit={soumettre} className="space-y-3.5">
      <div><label htmlFor="pro-metier" className="label">Statut demandé</label><select id="pro-metier" name="metier" required className="field" value={metier} onChange={(event) => setMetier(event.target.value)}>{metiers.map((item) => <option key={item}>{item}</option>)}</select></div>
      <div className="grid gap-2 sm:grid-cols-2"><div><label htmlFor="pro-nom" className="label">Nom ou raison sociale</label><input id="pro-nom" name="nom" required className="field" placeholder="Awa Diatta" /></div><div><label htmlFor="pro-ville" className="label">Ville ou village</label><input id="pro-ville" name="ville" required className="field" placeholder="Ziguinchor" /></div></div>
      <div className="grid gap-2 sm:grid-cols-2"><div><label htmlFor="pro-email" className="label">E-mail</label><input id="pro-email" name="email" type="email" required className="field" placeholder="vous@exemple.com" /></div><div><label htmlFor="pro-tel" className="label">Téléphone</label><input id="pro-tel" name="telephone" className="field" placeholder="+221 77 000 00 00" /></div></div>
      <div><label htmlFor="pro-experience" className="label">Présentation de votre activité</label><textarea id="pro-experience" name="experience" rows={3} required className="field resize-none" placeholder="Votre activité, votre expérience, vos langues, les services proposés…" /></div>

      <section aria-labelledby="justificatifs-title" className="rounded-2xl border border-encre/10 bg-sable-50/60 p-4">
        <div className="flex items-start gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-vert/10 text-vert" aria-hidden="true"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M7 3.75h7l3.25 3.25v13.25H7z" /><path d="M14 3.75V7h3.25M9.5 12h5M9.5 15.5h5" /></svg></div><div><h2 id="justificatifs-title" className="text-[0.8125rem] font-semibold text-vert">Joindre vos documents justificatifs</h2><p className="mt-1 text-[0.6875rem] leading-relaxed text-encre/55">Importez les documents permettant de vérifier votre identité et votre activité professionnelle.</p></div></div>
        <div className="mt-3 rounded-xl border border-encre/10 bg-surface px-3 py-2.5 text-[0.625rem] leading-relaxed text-encre/60"><p><span className="font-semibold text-encre/75">Documents obligatoires :</span> {indications.obligatoires.join(" · ")}</p><p className="mt-1"><span className="font-semibold text-encre/75">Facultatifs :</span> {indications.facultatifs.join(" · ")}</p></div>
        <div onDragOver={(event) => { event.preventDefault(); setGlisse(true); }} onDragLeave={() => setGlisse(false)} onDrop={deposer} className={`mt-3 rounded-xl border border-dashed px-4 py-5 text-center transition-colors ${glisse ? "border-cuivre bg-ocre-100/40" : "border-vert/25 bg-surface"}`}><input ref={inputRef} type="file" accept={acceptedExtensions} multiple className="sr-only" onChange={(event) => { if (event.target.files) ajouterFichiers(event.target.files); event.target.value = ""; }} /><p className="text-[0.6875rem] text-encre/60">Glissez-déposez vos fichiers ici</p><button type="button" onClick={() => inputRef.current?.click()} className="mt-2 rounded-lg bg-vert px-3 py-2 text-[0.6875rem] font-semibold text-sable transition-colors hover:bg-vert-600">Ajouter des fichiers</button><p className="mt-2 text-[0.5625rem] text-encre/40">PDF, JPG, JPEG ou PNG · 10 Mo maximum par fichier · {maxFiles} fichiers maximum</p></div>
        {fichiers.length > 0 && <ul className="mt-3 space-y-2" aria-label="Fichiers ajoutés">{fichiers.map(({ id, file }) => <li key={id} className="flex items-center gap-2 rounded-lg border border-encre/8 bg-surface px-3 py-2"><svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-cuivre" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M7 3.75h7l3.25 3.25v13.25H7z" /><path d="M14 3.75V7h3.25" /></svg><span className="min-w-0 flex-1 truncate text-[0.6875rem] text-encre/75">{file.name}<span className="ml-1 text-encre/40">({tailleLisible(file.size)})</span></span><button type="button" onClick={() => retirerFichier(id)} className="text-[0.625rem] font-semibold text-encre/45 underline underline-offset-2 hover:text-red-700">Supprimer</button></li>)}</ul>}
      </section>

      <label className="flex items-start gap-2 text-[0.6875rem] leading-relaxed text-encre/50"><input type="checkbox" required className="mt-0.5 accent-cuivre" /><span>Je certifie les informations fournies et j’accepte les conditions applicables aux professionnels.</span></label>
      {erreur && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-[0.6875rem] text-red-700">{erreur}</p>}
      {chargement && <div className="space-y-1" aria-live="polite"><div className="flex justify-between text-[0.625rem] text-encre/45"><span>Téléversement des justificatifs…</span><span>{progression}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-encre/10"><div className="h-full rounded-full bg-cuivre transition-all" style={{ width: `${progression}%` }} /></div></div>}
      <button type="submit" disabled={chargement} className="btn btn-ocre w-full disabled:opacity-60">{chargement ? "Envoi en cours…" : "Envoyer la demande de statut"}</button><p className="text-center text-[0.625rem] text-encre/40">Connexion requise pour déposer un dossier.</p>
    </form>
  );
}
