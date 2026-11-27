import type { Metadata } from "next";
import { DestinationsList } from "@/components/destinations-list";

export const metadata: Metadata = {
  title: "Destinations en Casamance",
  description:
    "Plages, bolongs, villages diola et patrimoine : découvrez les destinations de Casamance, leurs accès, saisons et temps forts.",
};

export default async function DestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const { q = "", cat = "" } = await searchParams;
  return <DestinationsList q={q} cat={cat} />;
}
