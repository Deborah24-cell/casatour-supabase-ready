"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/browser";

type Statut = "en_attente" | "acceptee" | "refusee" | "complement";
type Candidature = { id: string; metier: string; nom: string; ville: string; email: string; telephone: string | null; experience: string; statut: Statut; created_at: string };
type Justificatif = { id: string; file_name: string; file_size: number; mime_type: string; storage_path: string; url?: string };

const libelles: Record<Statut, { label: string; classe: string }> = {
  en_attente: { label: "À examiner", classe: "bg-ocre-100 text-ocre" }, acceptee: { label: "Acceptée", classe: "bg-vert/10 text-vert" }, refusee: { label: "Refusée", classe: "bg-red-50 text-red-700" }, complement: { label: "Complément", classe: "bg-sable-200 text-encre/60" },
};
const bucket = "professional-justificatifs";
function dateCourte(valeur: string) { const date = new Date(valeur); if (Number.isNaN(date.getTime())) return valeur; return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(date); }
function tailleLisible(bytes: number) { return `${(bytes / (1024 * 1024)).toFixed(bytes >= 1024 * 1024 ? 1 : 2)} Mo`; }

export function AdminApplications() {
  const [candidatures, setCandidatures] = useState<Candidature[]>([]);
  const [documents, setDocuments] = useState<Record<string, Justificatif[]>>({});
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [chargementDocs, setChargementDocs] = useState<string | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    async function charger() {
      const { data, error } = await supabase.from("professional_applications").select("id, metier, nom, ville, email, telephone, experience, statut, created_at").order("created_at", { ascending: false });
      if (error) setErreur("Les candidatures ne peuvent pas être chargées. Vérifiez les politiques RLS."); else setCandidatures((data ?? []) as Candidature[]);
      setChargement(false);
    }
    void charger();
  }, [supabase]);

  async function afficherDocuments(applicationId: string) {
    if (ouvert === applicationId) { setOuvert(null); return; }
    setOuvert(applicationId);
    if (documents[applicationId]) return;
    setChargementDocs(applicationId);
    const { data, error } = await supabase.from("professional_application_documents").select("id, file_name, file_size, mime_type, storage_path").eq("application_id", applicationId).order("created_at");
    if (error) { setErreur("Les justificatifs ne peuvent pas être chargés. Vérifiez la configuration du bucket privé."); setChargementDocs(null); return; }
    const avecLiens = await Promise.all((data ?? []).map(async (document) => {
      const { data: signed } = await supabase.storage.from(bucket).createSignedUrl(document.storage_path, 300);
      return { ...document, url: signed?.signedUrl } as Justificatif;
    }));
    setDocuments((actuels) => ({ ...actuels, [applicationId]: avecLiens }));
    setChargementDocs(null);
  }

  async function changerStatut(id: string, statut: Statut) {
    setErreur("");
    const candidature = candidatures.find((c) => c.id === id);
    const { error } = await supabase.from("professional_applications").update({ statut }).eq("id", id);
    if (error) { setErreur("La décision n’a pas été enregistrée. Vérifiez que les politiques RLS ont été exécutées."); return; }
    setCandidatures((items) => items.map((item) => (item.id === id ? { ...item, statut } : item)));
    setMessage(`Candidature ${libelles[statut].label.toLowerCase()}.`); window.setTimeout(() => setMessage(""), 5000);
    if (candidature && (statut === "acceptee" || statut === "refusee")) {
      const sujet = statut === "acceptee" ? "Candidature acceptée — KasaConnect" : "Candidature refusée — KasaConnect";
      const messageEmail = statut === "acceptee" ? `Votre candidature pour le statut ${candidature.metier} à ${candidature.ville} a été acceptée. Vous pouvez maintenant accéder à votre espace professionnel.` : `Votre candidature pour le statut ${candidature.metier} à ${candidature.ville} a été refusée. N'hésitez pas à nous contacter pour plus d'informations.`;
      fetch("/api/emails", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "statut_demande", clientEmail: candidature.email, clientNom: candidature.nom, sujet, message: messageEmail }) }).catch(() => {});
    }
  }

  if (chargement) return <p className="m-2 rounded-xl border border-dashed border-encre/15 px-4 py-6 text-center text-[0.75rem] text-encre/45">Chargement des candidatures…</p>;
  if (erreur && candidatures.length === 0) return <p role="alert" className="m-2 rounded-xl bg-red-50 px-4 py-3 text-[0.75rem] text-red-700">{erreur}</p>;
  if (candidatures.length === 0) return <p className="m-2 rounded-xl border border-dashed border-encre/15 px-4 py-6 text-center text-[0.75rem] text-encre/45">Aucune candidature enregistrée pour le moment.</p>;

  return <div>
    {(message || erreur) && <p role={erreur ? "alert" : undefined} className={`mx-2 mb-2 rounded-lg px-3.5 py-2.5 text-[0.75rem] ${erreur ? "bg-red-50 text-red-700" : "bg-sauge text-vert-600"}`}>{erreur || message}</p>}
    <div className="overflow-x-auto"><table className="w-full min-w-[65rem] border-collapse text-left text-[0.75rem]"><thead><tr className="border-b border-encre/10 text-[0.5625rem] uppercase tracking-[0.12em] text-encre/40"><th className="px-3 py-2.5 font-semibold">Candidat</th><th className="px-3 py-2.5 font-semibold">Ville</th><th className="px-3 py-2.5 font-semibold">Contact</th><th className="px-3 py-2.5 font-semibold">Déposée le</th><th className="px-3 py-2.5 font-semibold">Justificatifs</th><th className="px-3 py-2.5 font-semibold">Statut</th><th className="px-3 py-2.5 text-right font-semibold">Décision</th></tr></thead><tbody>{candidatures.map((candidature) => { const statut = libelles[candidature.statut] ?? { label: candidature.statut, classe: "bg-sable-100 text-encre/50" }; return <tr key={candidature.id} className="border-b border-encre/8 transition-colors last:border-0 hover:bg-sable-50/70"><td className="px-3 py-3 align-top"><p className="font-semibold text-vert">{candidature.nom}</p><p className="mt-0.5 text-[0.6875rem] text-encre/45">{candidature.metier}</p></td><td className="px-3 py-3 align-top text-encre/60">{candidature.ville}</td><td className="px-3 py-3 align-top"><p className="text-encre/60">{candidature.email}</p><p className="mt-0.5 text-[0.6875rem] text-encre/40">{candidature.telephone || "—"}</p></td><td className="whitespace-nowrap px-3 py-3 align-top text-[0.6875rem] text-encre/45">{dateCourte(candidature.created_at)}</td><td className="px-3 py-3 align-top"><button type="button" onClick={() => void afficherDocuments(candidature.id)} className="rounded border border-vert/20 px-2 py-1.5 text-[0.625rem] font-semibold text-vert hover:bg-sauge">{ouvert === candidature.id ? "Masquer" : "Voir les pièces"}</button>{ouvert === candidature.id && <div className="mt-2 min-w-48 rounded-lg border border-encre/10 bg-surface p-2">{chargementDocs === candidature.id ? <p className="text-[0.625rem] text-encre/45">Chargement…</p> : (documents[candidature.id] ?? []).length ? <ul className="space-y-1.5">{documents[candidature.id].map((document) => <li key={document.id}>{document.url ? <a href={document.url} target="_blank" rel="noreferrer" className="block truncate text-[0.625rem] font-medium text-vert underline underline-offset-2">{document.file_name} <span className="font-normal text-encre/40">({tailleLisible(document.file_size)})</span></a> : <span className="text-[0.625rem] text-encre/40">Lien indisponible</span>}</li>)}</ul> : <p className="text-[0.625rem] text-encre/45">Aucun fichier.</p>}</div>}</td><td className="px-3 py-3 align-top"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[0.625rem] font-semibold ${statut.classe}`}>{statut.label}</span></td><td className="px-3 py-3 align-top"><div className="flex justify-end gap-1.5"><button type="button" onClick={() => void changerStatut(candidature.id, "acceptee")} className="rounded bg-marine px-2.5 py-1.5 text-[0.625rem] font-semibold text-sable transition-colors hover:bg-marine-600">Valider</button><button type="button" onClick={() => void changerStatut(candidature.id, "complement")} className="rounded border border-ocre/30 px-2.5 py-1.5 text-[0.625rem] font-semibold text-ocre transition-colors hover:border-ocre hover:bg-ocre-100">Complément</button><button type="button" onClick={() => void changerStatut(candidature.id, "refusee")} className="rounded border border-encre/15 px-2.5 py-1.5 text-[0.625rem] font-semibold text-encre/55 transition-colors hover:border-red-300 hover:text-red-700">Refuser</button></div></td></tr>; })}</tbody></table></div>
    <p className="mx-2 mt-2 rounded-lg bg-sable-100 px-3 py-2 text-[0.625rem] leading-relaxed text-encre/45">Les liens vers les pièces sont privés et expirent après 5 minutes. Valider une candidature promeut automatiquement un compte voyageur en professionnel.</p>
  </div>;
}
