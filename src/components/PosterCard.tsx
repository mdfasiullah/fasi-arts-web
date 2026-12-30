"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Plus, Star } from "lucide-react";
import type { Poster, PrintSize } from "@/db/schema";
import { formatPrice, getPrintPrice } from "@/lib/currency";
import { useGallery } from "./GalleryProvider";

export function PosterCard({
  poster,
  sizes,
  index = 0,
  rating,
}: {
  poster: Poster;
  sizes: PrintSize[];
  index?: number;
  rating?: { average: number; count: number };
}) {
  const { currency, addLine, isLineInBag } = useGallery();
  const defaultSize = sizes[0];
  const bagKey = `poster-${poster.id}-poster-${defaultSize?.id ?? 0}`;
  const inBag = isLineInBag(bagKey);
  const price = defaultSize ? getPrintPrice(defaultSize, currency) : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className="glass glass-edge group relative overflow-hidden rounded-3xl transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_32px_64px_-28px_rgba(193,30,32,0.35)]"
    >
      <Link href={`/poster/${poster.slug}`} className="relative block overflow-hidden">
        <div className="aspect-[3/4] w-full overflow-hidden bg-[#394249]/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster.imageUrl}
            alt={poster.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131313]/88 via-transparent to-transparent" />
        <div className="absolute left-4 top-4 flex flex-col gap-2">
          {poster.edition === "limited" && (
            <span className="glass-red rounded-full px-3 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-[#D2CDBC]">
              Limited · {poster.editionSize ?? "—"}
            </span>
          )}
          {poster.featured && (
            <span className="glass rounded-full px-3 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-[#D2CDBC]">
              Featured
            </span>
          )}
        </div>
      </Link>

      <div className="relative -mt-8 space-y-3 p-5">
        <div className="flex items-center justify-between">
          <span className="font-display text-[10px] font-bold uppercase tracking-[0.26em] text-[#D26D6F]">
            {poster.code} · {poster.theme}
          </span>
          {rating && rating.count > 0 && (
            <span className="inline-flex items-center gap-1 font-display text-[10px] font-bold text-[#D26D6F]">
              <Star className="h-3 w-3 fill-[#C11E20] text-[#C11E20]" />
              {rating.average.toFixed(1)} ({rating.count})
            </span>
          )}
        </div>

        <Link href={`/poster/${poster.slug}`}>
          <h3 className="font-display text-lg font-extrabold uppercase leading-tight tracking-wide text-[#C11E20] transition-all duration-300 group-hover:drop-shadow-[0_0_14px_rgba(193,30,32,0.5)]">
            {poster.title}
          </h3>
        </Link>
        <p className="line-clamp-2 text-xs font-light leading-relaxed text-[#D2CDBC]/70">
          {poster.description}
        </p>

        <div className="flex items-end justify-between border-t border-[#D2CDBC]/10 pt-4">
          <div>
            <p className="font-display text-[10px] font-bold uppercase tracking-[0.18em] text-[#D2CDBC]/55">
              From
            </p>
            <p className="font-display text-xl font-extrabold text-[#D2CDBC]">
              {formatPrice(price, currency)}
            </p>
            {defaultSize && (
              <p className="text-[10px] font-light text-[#D26D6F]">
                {defaultSize.label} · {sizes.length} sizes
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {defaultSize && (
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() =>
                  addLine({
                    key: bagKey,
                    artworkId: 0,
                    posterId: poster.id,
                    productKind: "poster",
                    variant: "poster",
                    printSizeId: defaultSize.id,
                    slug: poster.slug,
                    catalogNumber: poster.code,
                    title: poster.title,
                    medium: poster.theme,
                    imageUrl: poster.imageUrl,
                    variantLabel: `Poster · ${defaultSize.label} (${defaultSize.dimensions})`,
                    priceInr: defaultSize.priceInr,
                    priceUsd: defaultSize.priceUsd,
                  })
                }
                disabled={inBag}
                className={`rounded-full p-2.5 transition-all duration-300 ${
                  inBag
                    ? "bg-[#C11E20]/20 text-[#D26D6F]"
                    : "glass-soft text-[#D2CDBC] hover:border-[#C11E20]/60 hover:text-[#C11E20]"
                }`}
                aria-label={inBag ? "Poster already in bag" : "Add poster to bag"}
              >
                {inBag ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </motion.button>
            )}
            <Link
              href={`/poster/${poster.slug}`}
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
