"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/browser";
import {
  dateCourte,
  estEnLigne,
  heureCourte,
  initiales,
  jourLisible,
  libelleRole,
  type ConversationResume,
  type MembreAnnuaire,
  type MessageConversation,
  type ProfilMessagerie,
} from "@/lib/messagerie";

type Filtre = "toutes" | "non_lues" | "epinglees" | "archivees";

const filtres: { cle: Filtre; label: string }[] = [
  { cle: "toutes", label: "Récentes" },
  { cle: "non_lues", label: "Non lues" },
  { cle: "epinglees", label: "Épinglées" },
  { cle: "archivees", label: "Archivées" },
];

function tailleLisible(octets?: number | null) {
  if (!octets) return "";
  if (octets < 1024) return `${octets} o`;
  if (octets < 1048576) return `${Math.round(octets / 1024)} Ko`;
  return `${(octets / 1048576).toFixed(1)} Mo`;
}

export function MessagerieApp({
  moiId,
  moiNom,
  conversationInitiale = null,
  erreurContactInitiale = null,
}: {
  moiId: string;
  moiNom: string;
  conversationInitiale?: string | null;
  erreurContactInitiale?: string | null;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [conversations, setConversations] = useState<ConversationResume[]>([]);
  const [actif, setActif] = useState<string | null>(conversationInitiale);
  const [messages, setMessages] = useState<MessageConversation[]>([]);
  const [profil, setProfil] = useState<ProfilMessagerie | null>(null);
  const [bloques, setBloques] = useState<string[]>([]);
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<Filtre>("toutes");
  const [draft, setDraft] = useState("");
  const [reponseA, setReponseA] = useState<MessageConversation | null>(null);
  const [fichier, setFichier] = useState<File | null>(null);
  const [chargementListe, setChargementListe] = useState(true);
  const [chargementFil, setChargementFil] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const [info, setInfo] = useState("");
  const [contactAutorise, setContactAutorise] = useState<boolean | null>(null);
  const [moiRole, setMoiRole] = useState<string | null>(null);
  const [modificationContact, setModificationContact] = useState(false);
  const [nouveau, setNouveau] = useState(false);
  const [annuaire, setAnnuaire] = useState<MembreAnnuaire[]>([]);
  const [rechercheAnnuaire, setRechercheAnnuaire] = useState("");
  const [chargementAnnuaire, setChargementAnnuaire] = useState(false);
  const [signatures, setSignatures] = useState<Record<string, string>>({});
  const [frappe, setFrappe] = useState("");
  const [rechercheMessage, setRechercheMessage] = useState("");
  const [rechercheOuverte, setRechercheOuverte] = useState(false);
  const finFil = useRef<HTMLDivElement | null>(null);
  const fichierRef = useRef<HTMLInputElement | null>(null);
  const canalFrappe = useRef<RealtimeChannel | null>(null);
  const dernierSignalFrappe = useRef(0);

  const chargerListe = useCallback(
    async (selectionnerPremiere = false) => {
      const { data, error } = await supabase.rpc("mes_conversations");
      if (error) {
        setErreur(
          "La messagerie n’est pas encore disponible sur ce projet : la migration 0014 doit être exécutée dans Supabase.",
        );
        setChargementListe(false);
        return;
      }
      const liste = (data ?? []) as ConversationResume[];
      setConversations(liste);
      setChargementListe(false);
      setErreur("");
      if (selectionnerPremiere && !actif && liste.length > 0 && window.innerWidth >= 900) {
        setActif(liste[0]?.id ?? null);
      }
    },
    [supabase, actif],
  );

  const resoudreSignatures = useCallback(
    async (liste: MessageConversation[]) => {
      const chemins = liste
        .map((message) => message.attachment_url)
        .filter((valeur): valeur is string => Boolean(valeur) && !valeur!.startsWith("http"));
      if (chemins.length === 0) return;
      const paires = await Promise.all(
        chemins.map(async (chemin) => {
          const { data } = await supabase.storage.from("messagerie").createSignedUrl(chemin, 3600);
          return [chemin, data?.signedUrl ?? ""] as const;
        }),
      );
      setSignatures((actuelles) => {
        const suivantes = { ...actuelles };
        for (const [chemin, url] of paires) if (url) suivantes[chemin] = url;
        return suivantes;
      });
    },
    [supabase],
  );

  const chargerFil = useCallback(
    async (conversationId: string) => {
      setChargementFil(true);
      const { data, error } = await supabase.rpc("messages_conversation", {
        p_conversation: conversationId,
      });
      setChargementFil(false);
      if (error) {
        setErreur("Cette conversation n’a pas pu être chargée.");
        setMessages([]);
        return;
      }
      const liste = (data ?? []) as MessageConversation[];
      setMessages(liste);
      void resoudreSignatures(liste);
      void chargerListe();
    },
    [supabase, resoudreSignatures, chargerListe],
  );

  // Présence et chargement initial.
  useEffect(() => {
    void chargerListe(true);
    void supabase.rpc("signaler_presence");
    void supabase
      .from("profiles")
      .select("contact_autorise, role")
      .eq("id", moiId)
      .maybeSingle()
      .then(({ data }) => {
        setContactAutorise(data?.contact_autorise ?? false);
        setMoiRole(data?.role ?? null);
      });
    const battement = window.setInterval(() => {
      if (document.visibilityState === "visible") void supabase.rpc("signaler_presence");
    }, 60000);
    return () => window.clearInterval(battement);
  }, [supabase, chargerListe, moiId]);

  // Blocages du compte connecté.
  useEffect(() => {
    void supabase.rpc("mes_blocages").then(({ data }) => {
      setBloques(((data ?? []) as { id: string }[]).map((ligne) => ligne.id));
    });
  }, [supabase]);

  // Temps réel : nouveaux messages et mises à jour de conversation.
  useEffect(() => {
    const canal = supabase
      .channel(`messagerie-${moiId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const message = payload.new as MessageConversation & { conversation_id: string | null };
          const ouverte = actif;
          if (ouverte && message.conversation_id === ouverte) void chargerFil(ouverte);
          void chargerListe();
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "messages" },
        () => {
          if (actif) void chargerFil(actif);
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(canal);
    };
  }, [supabase, moiId, actif, chargerFil, chargerListe]);

  // Chargement du fil sélectionné et de la fiche correspondante.
  useEffect(() => {
    if (!actif) {
      setMessages([]);
      setProfil(null);
      return;
    }
    void chargerFil(actif);
    setReponseA(null);
    setRechercheMessage("");
    const conversation = conversations.find((item) => item.id === actif);
    if (conversation?.autre_id) {
      void supabase.rpc("profil_messagerie", { p_id: conversation.autre_id }).then(({ data }) => {
        const lignes = (data ?? []) as ProfilMessagerie[];
        setProfil(lignes[0] ?? null);
      });
    }
  }, [actif, supabase]); // eslint-disable-line react-hooks/exhaustive-deps

  // Indicateur « en train d'écrire » via Realtime broadcast.
  useEffect(() => {
    if (!actif) return;
    const canal = supabase
      .channel(`frappe-${actif}`, { config: { broadcast: { self: false } } })
      .on("broadcast", { event: "frappe" }, (payload) => {
        const nom = (payload.payload as { nom?: string } | null)?.nom;
        if (!nom) return;
        setFrappe(nom);
        window.setTimeout(() => setFrappe(""), 3500);
      })
      .subscribe();
    canalFrappe.current = canal;
    return () => {
      canalFrappe.current = null;
      void supabase.removeChannel(canal);
    };
  }, [actif, supabase]);

  useEffect(() => {
    finFil.current?.scrollIntoView({ block: "end" });
  }, [messages.length, actif]);

  // Auto-sélection sur grand écran une fois la liste chargée.
  useEffect(() => {
    if (!actif && conversations.length > 0 && window.innerWidth >= 900) {
      setActif(conversations[0]?.id ?? null);
    }
  }, [conversations, actif]);

  const conversationActive = conversations.find((item) => item.id === actif) ?? null;
  const correspondantBloque = Boolean(conversationActive?.autre_id && bloques.includes(conversationActive.autre_id));

  const filtrees = conversations.filter((conversation) => {
    const texte = `${conversation.autre_nom} ${conversation.dernier_message ?? ""}`.toLowerCase();
    if (recherche && !texte.includes(recherche.toLowerCase())) return false;
    if (filtre === "non_lues") return conversation.non_lus > 0;
    if (filtre === "epinglees") return conversation.est_epinglee;
    if (filtre === "archivees") return conversation.est_archivee;
    return !conversation.est_archivee;
  });

  const messagesAffiches = messages.filter(
    (message) =>
      !rechercheMessage ||
      message.contenu.toLowerCase().includes(rechercheMessage.toLowerCase()),
  );

  async function ouvrirNouveau() {
    setNouveau(true);
    setChargementAnnuaire(true);
    const { data } = await supabase.rpc("annuaire_messagerie", { p_recherche: rechercheAnnuaire });
    setAnnuaire((data ?? []) as MembreAnnuaire[]);
    setChargementAnnuaire(false);
  }

  async function chercherAnnuaire(valeur: string) {
    setRechercheAnnuaire(valeur);
    setChargementAnnuaire(true);
    const { data } = await supabase.rpc("annuaire_messagerie", { p_recherche: valeur });
    setAnnuaire((data ?? []) as MembreAnnuaire[]);
    setChargementAnnuaire(false);
  }

  async function demarrerAvec(membre: MembreAnnuaire) {
    const { data, error } = await supabase.rpc("demarrer_conversation", { p_autre: membre.id });
    if (error) {
      setErreur(error.message);
      return;
    }
    setNouveau(false);
    setInfo(`Conversation avec ${membre.nom}.`);
    setActif(data as string);
    await chargerListe();
  }

  async function envoyer() {
    if (!actif || envoi) return;
    const contenu = draft.trim();
    if (!contenu && !fichier) return;
    if (correspondantBloque) {
      setErreur("Vous avez bloqué ce contact. Débloquez-le pour reprendre la conversation.");
      return;
    }

    setEnvoi(true);
    setErreur("");
    let chemin: string | null = null;
    let nomFichier: string | null = null;
    let typeFichier: string | null = null;
    let tailleFichier: number | null = null;

    if (fichier) {
      if (fichier.size > 26214400) {
        setErreur("La pièce jointe ne doit pas dépasser 25 Mo.");
        setEnvoi(false);
        return;
      }
      const identifiant =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const nomPropre = fichier.name.replace(/[^a-zA-Z0-9._-]+/g, "-");
      chemin = `${actif}/${identifiant}-${nomPropre}`;
      const { error: erreurUpload } = await supabase.storage
        .from("messagerie")
        .upload(chemin, fichier, { contentType: fichier.type, upsert: false });
      if (erreurUpload) {
        setErreur("La pièce jointe n’a pas pu être envoyée. " + erreurUpload.message);
        setEnvoi(false);
        return;
      }
      nomFichier = fichier.name;
      typeFichier = fichier.type;
      tailleFichier = fichier.size;
    }

    const type = fichier
      ? fichier.type.startsWith("image/")
        ? "image"
        : fichier.type.startsWith("audio/")
          ? "audio"
          : "document"
      : "texte";

    const { error } = await supabase.rpc("envoyer_message_conversation", {
      p_conversation: actif,
      p_contenu: contenu,
      p_type: type,
      p_reply: reponseA?.id ?? null,
      p_fichier_url: chemin,
      p_fichier_nom: nomFichier,
      p_fichier_type: typeFichier,
      p_fichier_taille: tailleFichier,
    });

    setEnvoi(false);
    if (error) {
      setErreur("Le message n’a pas pu être envoyé. " + error.message);
      return;
    }

    setDraft("");
    setFichier(null);
    setReponseA(null);
    if (fichierRef.current) fichierRef.current.value = "";
    await chargerFil(actif);
  }

  function signalerFrappe() {
    const maintenant = Date.now();
    if (maintenant - dernierSignalFrappe.current < 1800) return;
    dernierSignalFrappe.current = maintenant;
    void canalFrappe.current?.send({
      type: "broadcast",
      event: "frappe",
      payload: { nom: moiNom },
    });
  }

  async function actionConversation(
    action: "archiver" | "epingler" | "muet" | "retirer",
    conversation: ConversationResume,
  ) {
    if (action === "retirer") {
      if (!window.confirm("Retirer cette conversation de votre liste ? Les messages restent conservés pour l’autre personne.")) return;
      await supabase.rpc("retirer_conversation", { p_conversation: conversation.id });
      setActif(null);
      await chargerListe();
      return;
    }

    const args: Record<string, boolean> = {};
    if (action === "archiver") args.p_archive = !conversation.est_archivee;
    if (action === "epingler") args.p_epingle = !conversation.est_epinglee;
    if (action === "muet") args.p_muet = !conversation.est_muet;
    const { error } = await supabase.rpc("regler_conversation", {
      p_conversation: conversation.id,
      p_archive: args.p_archive ?? null,
      p_epingle: args.p_epingle ?? null,
      p_muet: args.p_muet ?? null,
    });
    if (error) setErreur(error.message);
    await chargerListe();
  }

  async function modifierMessage(message: MessageConversation) {
    const contenu = window.prompt("Modifier votre message :", message.contenu);
    if (contenu === null || !contenu.trim()) return;
    const { error } = await supabase.rpc("modifier_message", {
      p_id: message.id,
      p_contenu: contenu.trim(),
    });
    if (error) setErreur("Ce message ne peut plus être modifié (délai de 15 minutes).");
    else if (actif) await chargerFil(actif);
  }

  async function supprimerMessage(message: MessageConversation) {
    if (!window.confirm("Supprimer ce message pour tout le monde ?")) return;
    const { error } = await supabase.rpc("supprimer_message", { p_id: message.id });
    if (error) setErreur("Ce message ne peut pas être supprimé.");
    else if (actif) await chargerFil(actif);
  }

  async function signalerMessage(message: MessageConversation) {
    const motif = window.prompt("Motif du signalement (visible par la modération) :");
    if (!motif || motif.trim().length < 3) return;
    const { error } = await supabase.rpc("signaler_message", {
      p_message: message.id,
      p_motif: motif.trim(),
    });
    setInfo(error ? "Le signalement n’a pas pu être enregistré." : "Signalement transmis à la modération.");
  }

  async function bloquer() {
    if (!conversationActive?.autre_id) return;
    const confirmation = correspondantBloque
      ? "Débloquer ce contact ?"
      : "Bloquer ce contact ? Il ne pourra plus vous envoyer de messages.";
    if (!window.confirm(confirmation)) return;
    const { error } = await supabase.rpc(
      correspondantBloque ? "debloquer_utilisateur" : "bloquer_utilisateur",
      { p_cible: conversationActive.autre_id },
    );
    if (error) {
      setErreur(error.message);
      return;
    }
    const { data } = await supabase.rpc("mes_blocages");
    setBloques(((data ?? []) as { id: string }[]).map((ligne) => ligne.id));
    setInfo(correspondantBloque ? "Contact débloqué." : "Contact bloqué.");
  }

  async function signalerContact() {
    if (!conversationActive?.autre_id) return;
    const motif = window.prompt("Motif du signalement de ce contact :");
    if (!motif || motif.trim().length < 3) return;
    const { error } = await supabase.rpc("signaler_utilisateur", {
      p_cible: conversationActive.autre_id,
      p_motif: motif.trim(),
    });
    setInfo(error ? "Le signalement n’a pas pu être enregistré." : "Signalement transmis à la modération.");
  }

  async function basculerContactAutorise() {
    if (contactAutorise === null || modificationContact) return;
    setModificationContact(true);
    setErreur("");
    const autoriser = !contactAutorise;
    const { error } = await supabase.rpc("regler_contact_autorise", {
      p_autorise: autoriser,
    });
    setModificationContact(false);
    if (error) {
      setErreur(`Le réglage de prise de contact n’a pas pu être enregistré. ${error.message}`);
      return;
    }
    setContactAutorise(autoriser);
    setInfo(autoriser ? "Les membres peuvent maintenant initier une conversation avec vous." : "Les nouvelles prises de contact sont désactivées.");
  }

  return (
    <div className="container-x py-5 lg:py-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Messagerie</p>
          <h1 className="mt-2 font-display text-2xl text-vert sm:text-3xl">Vos conversations</h1>
          <p className="mt-1 text-[0.75rem] text-encre/50">
            Échangez avec les voyageurs, guides, artisans et gérants d’établissement de KasaConnect.
          </p>
        </div>
        <button type="button" onClick={() => void ouvrirNouveau()} className="btn btn-primary !py-2.5 !text-[0.75rem]">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Nouveau message
        </button>
      </div>

      {erreur && (
        <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-[0.75rem] text-red-700">
          {erreur}
        </p>
      )}
      {erreurContactInitiale && (
        <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-[0.75rem] text-red-700">
          La conversation n’a pas pu être démarrée : {erreurContactInitiale}
        </p>
      )}
      {info && !erreur && (
        <p className="mt-3 rounded-lg border border-vert/15 bg-sauge px-4 py-2.5 text-[0.75rem] text-vert-600">
          {info}
        </p>
      )}

      <div className="mt-4 grid overflow-hidden rounded-2xl border border-encre/10 bg-surface shadow-[0_10px_40px_-34px_rgba(16,42,67,0.5)] md:grid-cols-[19rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)_17rem]">
        {/* Zone 1 — liste des conversations */}
        <aside className={`${actif ? "hidden md:flex" : "flex"} h-[calc(100dvh-13rem)] min-h-[30rem] flex-col border-r border-encre/10`}>
          <div className="space-y-2 border-b border-encre/10 p-3">
            <label className="relative block">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-encre/35"
              >
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <input
                value={recherche}
                onChange={(event) => setRecherche(event.target.value)}
                placeholder="Rechercher une conversation…"
                aria-label="Rechercher une conversation"
                className="field !py-2 !pl-8 !text-[0.75rem]"
              />
            </label>
            <div className="flex flex-wrap gap-1">
              {filtres.map((item) => (
                <button
                  key={item.cle}
                  type="button"
                  onClick={() => setFiltre(item.cle)}
                  className={`rounded-full px-2.5 py-1 text-[0.625rem] font-semibold transition ${
                    filtre === item.cle
                      ? "bg-marine text-sable"
                      : "border border-encre/10 text-encre/50 hover:text-vert"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {chargementListe ? (
              <p className="px-4 py-8 text-center text-[0.75rem] text-encre/45">Chargement…</p>
            ) : filtrees.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-[0.8125rem] font-semibold text-vert">Aucune conversation</p>
                <p className="mt-1 text-[0.6875rem] leading-relaxed text-encre/45">
                  {conversations.length === 0
                    ? "Démarrez un échange avec un membre de la plateforme."
                    : "Aucune conversation ne correspond à ce filtre."}
                </p>
                <button
                  type="button"
                  onClick={() => void ouvrirNouveau()}
                  className="mt-3 text-[0.6875rem] font-semibold text-ocre underline underline-offset-2"
                >
                  Écrire à un membre
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-encre/8">
                {filtrees.map((conversation) => (
                  <li key={conversation.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => {
                        setActif(conversation.id);
                        setInfo("");
                      }}
                      className={`flex w-full gap-2.5 px-3 py-3 text-left transition-colors ${
                        actif === conversation.id ? "bg-sable-100" : "hover:bg-sable-50"
                      }`}
                    >
                      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marine text-[0.625rem] font-semibold text-sable">
                        {initiales(conversation.autre_nom)}
                        {estEnLigne(conversation.derniere_connexion) && (
                          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-emerald-500" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className={`truncate text-[0.75rem] ${conversation.non_lus > 0 ? "font-bold text-vert" : "font-semibold text-encre/80"}`}>
                            {conversation.est_epinglee && <span aria-hidden="true" className="mr-1 text-ocre">📌</span>}
                            {conversation.autre_nom}
                          </span>
                          <span className="shrink-0 text-[0.5625rem] text-encre/35">
                            {dateCourte(conversation.dernier_message_le)}
                          </span>
                        </span>
                        <span className="mt-0.5 flex items-center justify-between gap-2">
                          <span className={`truncate text-[0.6875rem] ${conversation.non_lus > 0 ? "font-medium text-encre/70" : "text-encre/45"}`}>
                            {conversation.dernier_message_de_moi ? "Vous : " : ""}
                            {conversation.dernier_message ?? "Nouvelle conversation"}
                          </span>
                          {conversation.non_lus > 0 && (
                            <span className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-cuivre px-1 text-[0.5rem] font-bold text-white">
                              {conversation.non_lus > 9 ? "9+" : conversation.non_lus}
                            </span>
                          )}
                          {conversation.est_muet && <span className="text-[0.5625rem] text-encre/30">🔇</span>}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-encre/10 px-3 py-2 text-[0.5625rem] leading-relaxed text-encre/35">
            <p>{moiNom} · {conversations.filter((c) => c.non_lus > 0).length} conversation(s) non lue(s)</p>
            {moiRole === "voyageur" && (
              <button
                type="button"
                onClick={() => void basculerContactAutorise()}
                disabled={contactAutorise === null || modificationContact}
                aria-pressed={contactAutorise ?? false}
                className="mt-1 text-left font-semibold text-ocre underline underline-offset-2 hover:text-vert disabled:opacity-50"
              >
                {modificationContact
                  ? "Enregistrement…"
                  : contactAutorise
                    ? "Désactiver les nouvelles prises de contact"
                    : "Autoriser les membres à vous contacter"}
              </button>
            )}
          </div>
        </aside>

        {/* Zone 2 — fenêtre de discussion */}
        <section className={`${actif ? "flex" : "hidden md:flex"} h-[calc(100dvh-13rem)] min-h-[30rem] min-w-0 flex-col`}>
          {conversationActive ? (
            <>
              <header className="flex items-center gap-2.5 border-b border-encre/10 px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => setActif(null)}
                  aria-label="Retour aux conversations"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-encre/12 text-encre/55 md:hidden"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marine text-[0.625rem] font-semibold text-sable">
                  {initiales(conversationActive.autre_nom)}
                  {estEnLigne(conversationActive.derniere_connexion) && (
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface bg-emerald-500" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.8125rem] font-semibold text-vert">
                    {conversationActive.autre_nom}
                    {conversationActive.autre_verifie && (
                      <span className="ml-1.5 inline-flex items-center rounded bg-sauge px-1 py-0.5 align-middle text-[0.5rem] font-bold uppercase tracking-wide text-vert-600">
                        Vérifié
                      </span>
                    )}
                  </p>
                  <p className="truncate text-[0.625rem] text-encre/45">
                    {estEnLigne(conversationActive.derniere_connexion)
                      ? "En ligne"
                      : conversationActive.derniere_connexion
                        ? `Vu ${dateCourte(conversationActive.derniere_connexion)}`
                        : libelleRole(conversationActive.autre_role)}
                    {frappe ? ` · ${frappe} écrit…` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setRechercheOuverte((valeur) => !valeur)}
                    aria-label="Rechercher dans la conversation"
                    aria-expanded={rechercheOuverte}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-encre/12 text-encre/45 hover:text-vert"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => void actionConversation("epingler", conversationActive)}
                    aria-label={conversationActive.est_epinglee ? "Désépingler" : "Épingler"}
                    aria-pressed={conversationActive.est_epinglee}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border text-[0.75rem] ${
                      conversationActive.est_epinglee ? "border-ocre/40 text-ocre" : "border-encre/12 text-encre/45 hover:text-vert"
                    }`}
                  >
                    📌
                  </button>
                </div>
              </header>

              {rechercheOuverte && (
                <div className="border-b border-encre/10 px-3 py-2">
                  <input
                    value={rechercheMessage}
                    onChange={(event) => setRechercheMessage(event.target.value)}
                    placeholder="Rechercher un message dans cette conversation…"
                    aria-label="Rechercher un message"
                    className="field !py-1.5 !text-[0.6875rem]"
                  />
                </div>
              )}

              <div className="min-h-0 flex-1 overflow-y-auto bg-sable-50/60 px-3 py-3 sm:px-4">
                {chargementFil ? (
                  <p className="py-8 text-center text-[0.75rem] text-encre/45">Chargement des messages…</p>
                ) : messagesAffiches.length === 0 ? (
                  <div className="py-10 text-center">
                    <p className="text-[0.8125rem] font-semibold text-vert">
                      {rechercheMessage ? "Aucun message ne correspond." : "Aucun message pour le moment."}
                    </p>
                    <p className="mt-1 text-[0.6875rem] text-encre/45">
                      {rechercheMessage ? "Essayez un autre mot." : "Écrivez le premier message ci-dessous."}
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-1.5">
                    {messagesAffiches.map((message, index) => {
                      const jour = jourLisible(message.created_at);
                      const precedent = index > 0 ? messagesAffiches[index - 1] : null;
                      const nouveauJour =
                        !precedent || jourLisible(precedent.created_at) !== jour;
                      const original = message.reply_to
                        ? messages.find((item) => item.id === message.reply_to)
                        : null;
                      const url = message.attachment_url
                        ? message.attachment_url.startsWith("http")
                          ? message.attachment_url
                          : signatures[message.attachment_url]
                        : null;
                      return (
                        <li key={message.id}>
                          {nouveauJour && (
                            <p className="my-3 text-center">
                              <span className="rounded-full bg-surface px-2.5 py-1 text-[0.5625rem] font-semibold uppercase tracking-wider text-encre/40 shadow-sm">
                                {jour}
                              </span>
                            </p>
                          )}
                          <div className={`group flex flex-col ${message.de_moi ? "items-end" : "items-start"}`}>
                            <div
                              className={`relative max-w-[85%] rounded-2xl px-3 py-2 text-[0.75rem] leading-relaxed shadow-sm sm:max-w-[75%] ${
                                message.de_moi
                                  ? "rounded-br-md bg-marine text-ivoire"
                                  : "rounded-bl-md bg-surface text-encre/80 ring-1 ring-encre/8"
                              }`}
                            >
                              {original && (
                                <p
                                  className={`mb-1 rounded border-l-2 px-2 py-1 text-[0.625rem] ${
                                    message.de_moi
                                      ? "border-sable/40 bg-ivoire/10 text-sable/70"
                                      : "border-ocre/50 bg-sable-50 text-encre/45"
                                  }`}
                                >
                                  <span className="block font-semibold">Réponse</span>
                                  <span className="line-clamp-2">{original.contenu}</span>
                                </p>
                              )}

                              {message.supprime ? (
                                <p className="italic opacity-60">Message supprimé</p>
                              ) : (
                                <p className="whitespace-pre-line break-words">{message.contenu}</p>
                              )}

                              {url && (
                                <div className="mt-1.5">
                                  {message.message_type === "image" ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={url}
                                      alt={message.attachment_name ?? "Photo envoyée"}
                                      className="max-h-64 w-auto max-w-full rounded-lg object-cover"
                                    />
                                  ) : message.message_type === "audio" ? (
                                    <audio controls src={url} className="max-w-full">
                                      Votre navigateur ne lit pas cet audio.
                                    </audio>
                                  ) : (
                                    <a
                                      href={url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2 py-1 text-[0.625rem] font-semibold underline underline-offset-2 ${
                                        message.de_moi ? "border-sable/30 text-sable" : "border-encre/15 text-ocre"
                                      }`}
                                    >
                                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                        <path d="M14 3H7a1 1 0 00-1 1v16a1 1 0 001 1h10a1 1 0 001-1V7zM14 3v4h4" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                                      </svg>
                                      <span className="truncate">{message.attachment_name ?? "Pièce jointe"}</span>
                                    </a>
                                  )}
                                </div>
                              )}

                              <p className={`mt-1 flex items-center justify-end gap-1 text-[0.5625rem] ${message.de_moi ? "text-sable/55" : "text-encre/30"}`}>
                                {heureCourte(message.created_at)}
                                {message.de_moi && (
                                  <span aria-label={message.lu ? "Lu" : "Envoyé"} title={message.lu ? "Lu" : "Envoyé"}>
                                    {message.lu ? "✓✓" : "✓"}
                                  </span>
                                )}
                              </p>
                            </div>

                            {!message.supprime && (
                              <div className={`mt-0.5 flex flex-wrap gap-2 text-[0.5625rem] text-encre/35 transition-opacity md:opacity-0 md:group-hover:opacity-100`}>
                                <button type="button" onClick={() => setReponseA(message)} className="hover:text-vert">
                                  Répondre
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void navigator.clipboard?.writeText(message.contenu)}
                                  className="hover:text-vert"
                                >
                                  Copier
                                </button>
                                {message.de_moi ? (
                                  <>
                                    <button type="button" onClick={() => void modifierMessage(message)} className="hover:text-vert">
                                      Modifier
                                    </button>
                                    <button type="button" onClick={() => void supprimerMessage(message)} className="hover:text-red-700">
                                      Supprimer
                                    </button>
                                  </>
                                ) : (
                                  <button type="button" onClick={() => void signalerMessage(message)} className="hover:text-red-700">
                                    Signaler
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </li>
                      );
                    })}
                    <div ref={finFil} />
                  </ul>
                )}
              </div>

              <div className="border-t border-encre/10 p-2.5 sm:p-3">
                {correspondantBloque && (
                  <p className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-[0.6875rem] text-red-700">
                    Vous avez bloqué ce contact. Débloquez-le pour lui répondre.
                  </p>
                )}
                {reponseA && (
                  <div className="mb-2 flex items-start justify-between gap-2 rounded-lg border-l-2 border-ocre bg-sable-50 px-2.5 py-1.5 text-[0.625rem] text-encre/55">
                    <span className="min-w-0">
                      <span className="block font-semibold text-vert">Réponse à un message</span>
                      <span className="line-clamp-1">{reponseA.contenu}</span>
                    </span>
                    <button type="button" onClick={() => setReponseA(null)} aria-label="Annuler la réponse" className="text-encre/40 hover:text-red-700">
                      ✕
                    </button>
                  </div>
                )}

                {fichier && (
                  <div className="mb-2 rounded-lg border border-encre/12 bg-sable-50 px-2.5 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 truncate text-[0.625rem] font-medium text-encre/65">
                        📎 {fichier.name} · {tailleLisible(fichier.size)}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFichier(null);
                          if (fichierRef.current) fichierRef.current.value = "";
                        }}
                        aria-label="Retirer la pièce jointe"
                        className="text-[0.6875rem] text-encre/40 hover:text-red-700"
                      >
                        ✕
                      </button>
                    </div>
                    {envoi && (
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-encre/10">
                        <div className="h-full w-1/2 animate-pulse rounded-full bg-cuivre" />
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => fichierRef.current?.click()}
                    aria-label="Joindre un fichier"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-encre/12 text-encre/45 hover:text-vert"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M20 11.5l-7.8 7.8a5 5 0 01-7-7l8-8a3.4 3.4 0 014.8 4.8l-8 8a1.8 1.8 0 01-2.6-2.6l7.2-7.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <input
                    ref={fichierRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,audio/mpeg,audio/mp4,audio/webm,audio/ogg"
                    className="hidden"
                    onChange={(event) => {
                      const selection = event.target.files?.[0] ?? null;
                      if (selection && selection.size > 26214400) {
                        setErreur("La pièce jointe ne doit pas dépasser 25 Mo.");
                        event.target.value = "";
                        return;
                      }
                      setErreur("");
                      setFichier(selection);
                    }}
                  />
                  <textarea
                    value={draft}
                    onChange={(event) => {
                      setDraft(event.target.value);
                      signalerFrappe();
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.shiftKey) {
                        event.preventDefault();
                        void envoyer();
                      }
                    }}
                    rows={1}
                    maxLength={4000}
                    placeholder={correspondantBloque ? "Contact bloqué" : "Écrivez votre message… (Entrée pour envoyer, Maj+Entrée pour un retour à la ligne)"}
                    aria-label="Votre message"
                    disabled={correspondantBloque}
                    className="field max-h-32 min-h-9 resize-none !py-2 !text-[0.75rem] disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => void envoyer()}
                    disabled={envoi || correspondantBloque || (!draft.trim() && !fichier)}
                    aria-label="Envoyer le message"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cuivre text-white transition hover:bg-cuivre-600 disabled:opacity-40"
                  >
                    {envoi ? (
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M4 12l16-8-6 16-3-6-7-2z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                      </svg>
                    )}
                  </button>
                </div>
                <p className="mt-1.5 text-[0.5625rem] text-encre/35">
                  Pièces jointes : images, PDF et audio · 25 Mo maximum. Les conversations privées ne sont
                  visibles que par leurs participants.
                </p>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sage text-vert">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M21 12a8 8 0 01-8 8H5l-2 2V12a8 8 0 018-8h2a8 8 0 018 8z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <p className="text-[0.875rem] font-semibold text-vert">Sélectionnez une conversation</p>
              <p className="max-w-xs text-[0.6875rem] leading-relaxed text-encre/45">
                Ou écrivez à un guide, un artisan, un gérant d’établissement ou un voyageur depuis le
                bouton « Nouveau message ».
              </p>
            </div>
          )}
        </section>

        {/* Zone 3 — informations complémentaires */}
        {conversationActive && (
          <aside className="hidden border-l border-encre/10 p-4 xl:block">
            <div className="text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-marine text-lg font-semibold text-sable">
                {initiales(conversationActive.autre_nom)}
              </span>
              <p className="mt-2 text-[0.8125rem] font-semibold text-vert">{conversationActive.autre_nom}</p>
              <p className="text-[0.625rem] text-encre/45">
                {libelleRole(conversationActive.autre_role)}
                {profil?.metier ? ` · ${profil.metier}` : ""}
              </p>
              {conversationActive.autre_verifie && (
                <span className="mt-1 inline-flex rounded bg-sauge px-1.5 py-0.5 text-[0.5rem] font-bold uppercase tracking-wide text-vert-600">
                  Profil vérifié
                </span>
              )}
              <p className="mt-1 text-[0.5625rem] text-encre/35">
                {estEnLigne(conversationActive.derniere_connexion)
                  ? "En ligne"
                  : conversationActive.derniere_connexion
                    ? `Dernière connexion ${dateCourte(conversationActive.derniere_connexion)}`
                    : "Dernière connexion non disponible"}
              </p>
            </div>

            <dl className="mt-4 space-y-2 border-t border-encre/8 pt-3 text-[0.6875rem]">
              <div className="flex justify-between gap-2">
                <dt className="text-encre/40">Localisation</dt>
                <dd className="text-right font-medium text-encre/70">{profil?.ville ?? "Non renseignée"}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-encre/40">Conversation</dt>
                <dd className="text-right font-medium text-encre/70">
                  {conversationActive.conversation_type === "direct" ? "Privée" : conversationActive.conversation_type}
                </dd>
              </div>
            </dl>

            {profil?.description && (
              <p className="mt-3 rounded-lg bg-sable-50 p-2.5 text-[0.625rem] leading-relaxed text-encre/55">
                {profil.description}
              </p>
            )}

            {conversationActive.offre_ref && (
              <p className="mt-3 rounded-lg border border-encre/10 p-2.5 text-[0.625rem] text-encre/55">
                <span className="block font-semibold text-vert">Offre concernée</span>
                {conversationActive.offre_ref}
              </p>
            )}

            <div className="mt-4 space-y-1.5 border-t border-encre/8 pt-3">
              <button
                type="button"
                onClick={() => void actionConversation("archiver", conversationActive)}
                className="w-full rounded-lg px-2 py-1.5 text-left text-[0.625rem] font-medium text-encre/55 hover:bg-sable-100 hover:text-vert"
              >
                {conversationActive.est_archivee ? "Désarchiver la conversation" : "Archiver la conversation"}
              </button>
              <button
                type="button"
                onClick={() => void actionConversation("muet", conversationActive)}
                className="w-full rounded-lg px-2 py-1.5 text-left text-[0.625rem] font-medium text-encre/55 hover:bg-sable-100 hover:text-vert"
              >
                {conversationActive.est_muet ? "Réactiver les notifications" : "Mettre en sourdine"}
              </button>
              <button
                type="button"
                onClick={() => void signalerContact()}
                className="w-full rounded-lg px-2 py-1.5 text-left text-[0.625rem] font-medium text-encre/55 hover:bg-sable-100 hover:text-red-700"
              >
                Signaler ce contact
              </button>
              <button
                type="button"
                onClick={() => void bloquer()}
                className="w-full rounded-lg px-2 py-1.5 text-left text-[0.625rem] font-medium text-encre/55 hover:bg-sable-100 hover:text-red-700"
              >
                {correspondantBloque ? "Débloquer ce contact" : "Bloquer ce contact"}
              </button>
              <button
                type="button"
                onClick={() => void actionConversation("retirer", conversationActive)}
                className="w-full rounded-lg px-2 py-1.5 text-left text-[0.625rem] font-medium text-encre/55 hover:bg-sable-100 hover:text-red-700"
              >
                Retirer de ma liste
              </button>
            </div>
          </aside>
        )}
      </div>

      {/* Nouveau message */}
      {nouveau && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-marine/50 p-4" role="dialog" aria-modal="true" aria-labelledby="titre-nouveau-message">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-surface shadow-2xl">
            <div className="flex items-center justify-between border-b border-encre/10 px-4 py-3">
              <h2 id="titre-nouveau-message" className="text-[0.8125rem] font-semibold text-vert">
                Nouveau message
              </h2>
              <button type="button" onClick={() => setNouveau(false)} aria-label="Fermer" className="text-encre/40 hover:text-vert">
                ✕
              </button>
            </div>
            <div className="p-3">
              <input
                autoFocus
                value={rechercheAnnuaire}
                onChange={(event) => void chercherAnnuaire(event.target.value)}
                placeholder="Rechercher un membre par nom ou métier…"
                aria-label="Rechercher un membre"
                className="field !py-2 !text-[0.75rem]"
              />
              <div className="mt-2 max-h-72 overflow-y-auto">
                {chargementAnnuaire ? (
                  <p className="py-6 text-center text-[0.6875rem] text-encre/45">Recherche…</p>
                ) : annuaire.length === 0 ? (
                  <p className="px-2 py-6 text-center text-[0.6875rem] leading-relaxed text-encre/45">
                    Aucun membre joignable ne correspond. Certains membres limitent les nouvelles
                    prises de contact depuis leurs préférences.
                  </p>
                ) : (
                  <ul className="divide-y divide-encre/8">
                    {annuaire.map((membre) => (
                      <li key={membre.id}>
                        <button
                          type="button"
                          onClick={() => void demarrerAvec(membre)}
                          className="flex w-full items-center gap-2.5 px-2 py-2.5 text-left hover:bg-sable-50"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-marine text-[0.5625rem] font-semibold text-sable">
                            {initiales(membre.nom)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[0.75rem] font-semibold text-vert">
                              {membre.nom} {membre.verifie && <span className="text-ocre">✓</span>}
                            </span>
                            <span className="block truncate text-[0.5625rem] text-encre/45">
                              {libelleRole(membre.role)}
                              {membre.metier ? ` · ${membre.metier}` : ""}
                              {membre.ville ? ` · ${membre.ville}` : ""}
                            </span>
                          </span>
                          <span className="text-[0.625rem] font-semibold text-ocre">Écrire</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
