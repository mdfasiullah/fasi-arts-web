import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getAllArtworksCached,
  getActivePrintSizesCached,
  getAllReviewStatsCached,
} from "@/lib/catalog";
import { GalleryExplorer } from "@/components/GalleryExplorer";

export const revalidate = 300;

export const metadata = {
  title: "Collection — Fasi Arts",
  description:
    "Original oil paintings, watercolors, charcoal portraits, and archival museum prints in five sizes.",
};

export default async function GalleryPage() {
  const [artworks, printSizes, ratingStats] = await Promise.all([
    getAllArtworksCached(),
    getActivePrintSizesCached(),
    getAllReviewStatsCached(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="animate-rise flex flex-col justify-between gap-6 border-b border-[#D2CDBC]/10 pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-display text-[10px] font-bold uppercase tracking-[0.3em] text-[#D26D6F]">
            Originals & Museum Prints
          </p>
          <h1 className="mt-2 font-display text-4xl font-black uppercase tracking-wide text-[#C11E20] sm:text-5xl">
            The Collection
          </h1>
          <p className="mt-3 max-w-2xl text-sm font-light leading-relaxed text-[#D2CDBC]/75">
            Buy originals or choose any work as an archival print — add to your
            bag and confirm in one tap on WhatsApp.
          </p>
        </div>
        <Link
          href="/posters"
          className="glass-red inline-flex items-center gap-2 self-start rounded-full px-5 py-3 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-[#D2CDBC] transition-all hover:shadow-[0_0_22px_-6px_rgba(193,30,32,0.8)]"
        >
          Explore Poster Editions
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10">
        <GalleryExplorer
          initialArtworks={artworks}
          printSizes={printSizes}
          ratingStats={ratingStats}
        />
      </div>
    </div>
  );
}
