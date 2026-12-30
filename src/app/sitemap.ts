import type { MetadataRoute } from "next";
import { getAllArtworksCached, getAllPostersCached } from "@/lib/catalog";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fasiarts.example.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/gallery`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/posters`, changeFrequency: "weekly", priority: 0.9 },
  ];

  try {
    const [artworks, posters] = await Promise.all([
      getAllArtworksCached(),
      getAllPostersCached(),
    ]);
    return [
      ...staticRoutes,
      ...artworks.map((art) => ({
        url: `${BASE_URL}/artwork/${art.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
      ...posters.map((poster) => ({
        url: `${BASE_URL}/poster/${poster.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
