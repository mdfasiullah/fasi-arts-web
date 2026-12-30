"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search, Shuffle, X } from "lucide-react";
import type { Artwork, PrintSize } from "@/db/schema";
import { formatPrice } from "@/lib/currency";
import { ArtworkCard } from "./ArtworkCard";
import { useGallery } from "./GalleryProvider";

const CATEGORIES = ["All", "Oil", "Portrait", "Watercolor", "Charcoal", "Abstract", "Print"];

export function GalleryExplorer({
  initialArtworks,
  printSizes,
  ratingStats = {},
}: {
  initialArtworks: Artwork[];
  printSizes: PrintSize[];
  ratingStats?: Record<string, { average: number; count: number }>;
}) {
  const { currency } = useGallery();
  const [category, setCategory] = useState("All");
  const [buyableOnly, setBuyableOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"curated" | "price-asc" | "price-desc">("curated");
  const [curatorPick, setCuratorPick] = useState<Artwork | null>(null);

  const pickForMe = () => {
    const pool = initialArtworks.filter((a) => a.status === "available");
    if (pool.length === 0) return;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setCuratorPick(next === curatorPick ? pool[(pool.indexOf(next) + 1) % pool.length] : next);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialArtworks.filter((art) => {
      if (category !== "All" && art.category !== category) return false;
      if (buyableOnly && art.status !== "available" && !art.printsAvailable) return false;
      if (q) {
        const hay = `${art.title} ${art.medium} ${art.catalogNumber} ${art.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) =>
        currency === "USD" ? a.priceUsd - b.priceUsd : a.priceInr - b.priceInr
      );
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) =>
        currency === "USD" ? b.priceUsd - a.priceUsd : b.priceInr - a.priceInr
      );
    }
    return list;
  }, [initialArtworks, category, buyableOnly, search, sortBy, currency]);

  return (
    <div className="space-y-8">
      {/* Liquid Glass Filter Toolbar */}
      <div className="glass glass-edge relative rounded-3xl p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`relative rounded-full px-4 py-1.5 font-display text-[11px] font-bold uppercase tracking-widest transition-all duration-300 ${
                category === cat
                  ? "bg-[#C11E20] text-white shadow-[0_0_20px_-4px_rgba(193,30,32,0.8)]"
                  : "glass-soft text-[#D26D6F] hover:text-[#D2CDBC]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-[#D2CDBC]/10 pt-4 sm:flex-row sm:items-center">
          <div className="relative max-w-sm flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D26D6F]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, medium, or FA-001..."
              className="field !pl-10 rounded-full"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 font-display text-[11px] font-bold uppercase tracking-widest text-[#D2CDBC]/80">
              <input
                type="checkbox"
                checked={buyableOnly}
                onChange={(e) => setBuyableOnly(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#C11E20]"
              />
              Buyable only
            </label>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "curated" | "price-asc" | "price-desc")
              }
              aria-label="Sort artworks"
              className="field rounded-full"
            >
              <option value="curated">Sort: Curated</option>
              <option value="price-asc">Price ↑ ({currency})</option>
              <option value="price-desc">Price ↓ ({currency})</option>
            </select>
          </div>
        </div>
      </div>

      {/* Unique UX: Curator's Pick animated spotlight */}
      <AnimatePresence>
        {curatorPick && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="glass glass-edge relative flex flex-col items-center gap-5 overflow-hidden rounded-3xl p-5 sm:flex-row sm:p-6"
          >
            <button
              type="button"
              onClick={() => setCuratorPick(null)}
              aria-label="Close curator pick"
              className="glass-soft absolute right-4 top-4 rounded-full p-1.5 text-[#D2CDBC]/60 hover:text-[#C11E20]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={curatorPick.imageUrl}
              alt={curatorPick.title}
              className="h-32 w-24 shrink-0 rounded-2xl border border-[#D2CDBC]/20 object-cover"
            />
            <div className="flex-1 text-center sm:text-left">
              <p className="inline-flex items-center gap-2 font-display text-[10px] font-bold uppercase tracking-[0.26em] text-[#D26D6F]">
                <Shuffle className="h-3.5 w-3.5" />
                Curator&apos;s Pick for you
              </p>
              <p className="mt-1.5 font-display text-xl font-black uppercase tracking-wide text-[#C11E20]">
                {curatorPick.title}
              </p>
              <p className="mt-1 text-xs font-light text-[#D2CDBC]/70">
                {curatorPick.catalogNumber} · {curatorPick.medium} ·{" "}
                <span className="font-bold text-[#D2CDBC]">
                  {formatPrice(currency === "USD" ? curatorPick.priceUsd : curatorPick.priceInr, currency)}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href={`/artwork/${curatorPick.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C11E20] px-5 py-2.5 font-display text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-[#D26D6F]"
              >
                View piece
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={pickForMe}
                className="glass-soft rounded-full p-2.5 text-[#D2CDBC] hover:text-[#C11E20]"
                aria-label="Another curator pick"
              >
                <Shuffle className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-[11px] font-bold uppercase tracking-[0.26em] text-[#D2CDBC]/50">
          Showing {filtered.length} of {initialArtworks.length} works
        </p>
        <button
          type="button"
          onClick={pickForMe}
          className="glass-soft inline-flex items-center gap-2 rounded-full px-4 py-2 font-display text-[10px] font-bold uppercase tracking-[0.2em] text-[#D26D6F] transition-all hover:border-[#C11E20]/50 hover:text-[#C11E20]"
        >
          <Shuffle className="h-3.5 w-3.5" />
          Surprise me
        </button>
      </div>

      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass rounded-3xl py-24 text-center"
        >
          <p className="font-display text-2xl font-extrabold uppercase tracking-wide text-[#C11E20]">
            Nothing found
          </p>
          <p className="mt-2 text-sm font-light text-[#D2CDBC]/65">
            Try clearing your filters — new works are added often.
          </p>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((artwork, i) => (
            <ArtworkCard
              key={artwork.id}
              artwork={artwork}
              printSizes={printSizes}
              index={i}
              rating={ratingStats[`artwork:${artwork.id}`]}
            />
          ))}
        </div>
      )}
    </div>
  );
}
