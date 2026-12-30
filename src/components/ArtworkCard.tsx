"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Check, Sparkles, Star } from "lucide-react";
import type { Artwork, PrintSize } from "@/db/schema";
import { formatPrice, getArtworkPrice, getLowestPrintPrice } from "@/lib/currency";
import { useGallery } from "./GalleryProvider";

export function ArtworkCard({
  artwork,
  printSizes,
  index = 0,
  rating,
}: {
  artwork: Artwork;
  printSizes: PrintSize[];
  index?: number;
  rating?: { average: number; count: number };
}) {
  const { currency, addLine, isLineInBag } = useGallery();
  const price = getArtworkPrice(artwork, currency);
  const lowestPrint = artwork.printsAvailable
    ? getLowestPrintPrice(printSizes, currency)
    : 0;

  const originalKey = `${artwork.id}-original-0`;
  const inBag = isLineInBag(originalKey);
  const isAvailable = artwork.status === "available";

  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className={`glass glass-edge group relative overflow-hidden rounded-3xl transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_32px_64px_-28px_rgba(193,30,32,0.35)] ${
        !isAvailable ? "opacity-75" : ""
      }`}
    >
      {/* Image */}
      <Link href={`/artwork/${artwork.slug}`} className="relative block overflow-hidden">
        <div className="aspect-[4/5] w-full overflow-hidden bg-[#394249]/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={artwork.imageUrl}
            alt={artwork.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
          />
        </div>

        {/* Liquid gradient wash */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131313]/85 via-transparent to-transparent" />

        {/* Status badges */}
        <div className="absolute left-4 top-4 flex flex-col gap-2">
          {artwork.status !== "available" && (
            <span className="glass rounded-full px-3 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-[#D2CDBC]">
              {artwork.status}
            </span>
          )}
          {artwork.featured && isAvailable && (
            <span className="glass-red rounded-full px-3 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-[#D2CDBC]">
              Featured
            </span>
          )}
        </div>
      </Link>

      {/* Placard */}
      <div className="relative -mt-8 space-y-3 p-5">
        <div className="flex items-center justify-between">
          <span className="font-display text-[10px] font-bold uppercase tracking-[0.26em] text-[#D26D6F]">
            {artwork.catalogNumber} · {artwork.category}
          </span>
          <span className="font-display text-[10px] font-bold tracking-widest text-[#D2CDBC]/45">
            {artwork.yearCreated}
          </span>
        </div>

        <Link href={`/artwork/${artwork.slug}`}>
          <h3 className="font-display text-lg font-extrabold uppercase leading-tight tracking-wide text-[#C11E20] transition-all duration-300 group-hover:drop-shadow-[0_0_14px_rgba(193,30,32,0.5)]">
            {artwork.title}
          </h3>
        </Link>
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs font-light text-[#D2CDBC]/70">
            {artwork.medium}
          </p>
          {rating && rating.count > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 font-display text-[10px] font-bold text-[#D26D6F]">
              <Star className="h-3 w-3 fill-[#C11E20] text-[#C11E20]" />
              {rating.average.toFixed(1)} ({rating.count})
            </span>
          )}
        </div>

        <div className="flex items-end justify-between border-t border-[#D2CDBC]/10 pt-4">
          <div>
            <p className="font-display text-xl font-extrabold text-[#D2CDBC]">
              {isAvailable ? formatPrice(price, currency) : "—"}
            </p>
            {artwork.printsAvailable && lowestPrint > 0 && (
              <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#D26D6F]">
                <Sparkles className="h-3 w-3" />
                Prints from {formatPrice(lowestPrint, currency)}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isAvailable && (
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() =>
                  addLine({
                    key: originalKey,
                    artworkId: artwork.id,
                    productKind: "artwork",
                    variant: "original",
                    slug: artwork.slug,
                    catalogNumber: artwork.catalogNumber,
                    title: artwork.title,
                    medium: artwork.medium,
                    imageUrl: artwork.imageUrl,
                    variantLabel: `Original · ${artwork.dimensions}`,
                    priceInr: artwork.priceInr,
                    priceUsd: artwork.priceUsd,
                  })
                }
                disabled={inBag}
                className={`rounded-full p-2.5 transition-all duration-300 ${
                  inBag
                    ? "bg-[#C11E20]/20 text-[#D26D6F]"
                    : "glass-soft text-[#D2CDBC] hover:border-[#C11E20]/60 hover:text-[#C11E20]"
                }`}
                aria-label={inBag ? "Original already in bag" : "Add original to bag"}
              >
                {inBag ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </motion.button>
            )}
            <Link
              href={`/artwork/${artwork.slug}`}
              className="rounded-full bg-[#C11E20] px-4 py-2 font-display text-[11px] font-bold uppercase tracking-widest text-white transition-all duration-300 hover:bg-[#D26D6F] hover:shadow-[0_0_24px_-4px_rgba(193,30,32,0.8)]"
            >
              Buy
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
