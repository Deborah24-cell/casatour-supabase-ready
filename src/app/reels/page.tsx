import type { Metadata } from "next";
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
        <div className="mt-5">
          <ReelsFeed reelsInitiaux={reels} />
        </div>
      </div>
    </section>
  );
}