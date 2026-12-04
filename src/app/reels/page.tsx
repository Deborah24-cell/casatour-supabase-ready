import type { Metadata } from "next";
import Link from "next/link";
import { ReelsFeed } from "@/components/reels-feed";
import { chargerReels } from "@/lib/community-reels-server";

export const metadata: Metadata = {
  title: "Reels KasaConnect",
  description: "Moments éphémères de la Casamance : photos et vidéos visibles pendant 24 heures.",
};

export default async function ReelsPage() {
  const reels = await chargerReels();
  return (
    <section className="container-x py-8 sm:py-12">
      <div className="mx-auto w-full max-w-[40rem]">
        <h1 className="font-display text-2xl leading-tight text-vert">Reels</h1>
        <p className="mt-0.5 text-[0.6875rem] text-encre/50">
          Moments éphémères : chaque Reel disparaît automatiquement après 24 heures.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-ocre px-2.5 py-1 text-[0.625rem] font-semibold text-white">
            Reel · 24 h
          </span>
          <Link
            href="/communaute#composer"
            className="rounded-full border border-encre/12 px-2.5 py-1 text-[0.625rem] font-semibold text-encre/55 transition hover:border-vert/40 hover:text-vert"
          >
            Créer une publication permanente
          </Link>
        </div>
        <div className="mt-5">
          <ReelsFeed reelsInitiaux={reels} />
        </div>
      </div>
    </section>
  );
}
