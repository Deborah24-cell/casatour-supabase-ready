import type { MetadataRoute } from "next";
import { destinations, professionnels, produits } from "@/lib/data";

const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://casatour.sn").replace(/\/+$/, "");

const pagesStatiques: { chemin: string; priorite: number; frequence: "weekly" | "monthly" }[] = [
  { chemin: "", priorite: 1, frequence: "weekly" },
  { chemin: "/destinations", priorite: 0.9, frequence: "weekly" },
  { chemin: "/guides", priorite: 0.9, frequence: "weekly" },
  { chemin: "/boutique", priorite: 0.8, frequence: "weekly" },
  { chemin: "/carte", priorite: 0.7, frequence: "monthly" },
  { chemin: "/galerie", priorite: 0.6, frequence: "monthly" },
  { chemin: "/gastronomie", priorite: 0.6, frequence: "monthly" },
  { chemin: "/videos", priorite: 0.6, frequence: "monthly" },
  { chemin: "/temoignages", priorite: 0.6, frequence: "monthly" },
  { chemin: "/communaute", priorite: 0.6, frequence: "weekly" },
  { chemin: "/assistant", priorite: 0.5, frequence: "monthly" },
  { chemin: "/contact", priorite: 0.5, frequence: "monthly" },
  { chemin: "/aide", priorite: 0.5, frequence: "monthly" },
  { chemin: "/pro", priorite: 0.5, frequence: "monthly" },
  { chemin: "/legal", priorite: 0.3, frequence: "monthly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const maintenant = new Date();

  return [
    ...pagesStatiques.map((page) => ({
      url: `${base}${page.chemin}`,
      lastModified: maintenant,
      changeFrequency: page.frequence,
      priority: page.priorite,
    })),
    ...destinations.map((destination) => ({
      url: `${base}/destinations/${destination.slug}`,
      lastModified: maintenant,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...professionnels.map((professionnel) => ({
      url: `${base}/guides/${professionnel.slug}`,
      lastModified: maintenant,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...produits.map((produit) => ({
      url: `${base}/boutique/${produit.slug}`,
      lastModified: maintenant,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
