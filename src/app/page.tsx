import React from "react";
import Link from "next/link";
import { ArrowRight, Frame, Globe2, MessageCircle, ShieldCheck } from "lucide-react";
import {
  getFeaturedArtworksCached,
  getFeaturedPostersCached,
  getActivePrintSizesCached,
  getActivePosterSizesCached,
  getAllReviewStatsCached,
} from "@/lib/catalog";
import { ArtworkCard } from "@/components/ArtworkCard";
import { PosterCard } from "@/components/PosterCard";
import { publicConfig } from "@/lib/env";

export const revalidate = 300;

export default async function HomePage() {
  const [featured, featuredPosters, printSizes, posterSizes, ratingStats] =
    await Promise.all([
      getFeaturedArtworksCached(),
      getFeaturedPostersCached(),
      getActivePrintSizesCached(),
      getActivePosterSizesCached(),
      getAllReviewStatsCached(),
    ]);
  const heroArtwork = featured[0];

  return (
    <div>
      {/* ─── Liquid Glass Hero ──────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
            {/* Copy */}
            <div className="animate-rise space-y-7 lg:col-span-6">
              <div className="glass-soft inline-flex items-center gap-2 rounded-full px-4 py-1.5">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C11E20] shadow-[0_0_10px_rgba(193,30,32,1)]" />
                <span className="font-display text-[10px] font-bold uppercase tracking-[0.3em] text-[#D26D6F]">
                  Live Exhibition · 2026
                </span>
              </div>

              <h1 className="font-display text-4xl font-black uppercase leading-[1.02] tracking-tight text-[#C11E20] drop-shadow-[0_0_28px_rgba(193,30,32,0.35)] sm:text-6xl lg:text-7xl">
                Bold Art.
                <br />
                <span className="text-[#D26D6F]">Made to Own.</span>
              </h1>

              <p className="max-w-xl text-base font-light leading-relaxed text-[#D2CDBC]/80">
                Original hand-painted works, archival museum prints and bold wall
                posters — two currencies. Build your bag, buy in a tap, and
                confirm everything personally on WhatsApp.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/gallery"
                  className="sheen animate-pulse-glow relative overflow-hidden rounded-full bg-[#C11E20] px-8 py-4 font-display text-sm font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#D26D6F]"
                >
                  Explore & Buy
                  <ArrowRight className="ml-2 inline h-4 w-4" />
                </Link>
                <Link
                  href="/posters"
                  className="glass-soft rounded-full px-8 py-4 font-display text-sm font-bold uppercase tracking-[0.18em] text-[#D2CDBC] transition-all hover:border-[#D26D6F]/50 hover:text-[#D26D6F]"
                >
                  Wall Posters
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-[#D2CDBC]/10 pt-6">
                {[
                  { icon: Frame, top: "Originals + Prints", sub: `${printSizes.length} print sizes` },
                  { icon: Globe2, top: "₹ INR · $ USD", sub: "Worldwide shipping" },
                  { icon: MessageCircle, top: "WhatsApp Buy", sub: "Personal concierge" },
                ].map((item) => (
                  <div key={item.top}>
                    <item.icon className="h-4 w-4 text-[#C11E20]" />
                    <p className="mt-2 font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#D2CDBC]">
                      {item.top}
                    </p>
                    <p className="mt-0.5 text-[11px] font-light text-[#D2CDBC]/55">
                      {item.sub}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Artwork Card */}
            <div className="animate-rise lg:col-span-6" style={{ animationDelay: "0.15s" }}>
              {heroArtwork && (
                <Link
                  href={`/artwork/${heroArtwork.slug}`}
                  className="glass glass-edge group relative block overflow-hidden rounded-3xl p-5 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_40px_80px_-30px_rgba(193,30,32,0.5)] sm:p-8"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#394249]/40">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={heroArtwork.imageUrl}
                      alt={heroArtwork.title}
                      className="h-full w-full object-cover transition-transform duration-[1100ms] group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-[#D2CDBC]/12 pt-4">
                    <div>
                      <p className="font-display text-[10px] font-bold uppercase tracking-[0.28em] text-[#D26D6F]">
                        {heroArtwork.catalogNumber} · Centerpiece
                      </p>
                      <p className="mt-1 font-display text-xl font-extrabold uppercase tracking-wide text-[#C11E20]">
                        {heroArtwork.title}
                      </p>
                    </div>
                    <span className="font-display text-[11px] font-bold uppercase tracking-widest text-[#D2CDBC]/60 transition-colors group-hover:text-[#C11E20]">
                      View →
                    </span>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Featured Grid ──────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#D2CDBC]/10 pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="font-display text-[10px] font-bold uppercase tracking-[0.3em] text-[#D26D6F]">
              Curated Selection
            </p>
            <h2 className="mt-2 font-display text-3xl font-black uppercase tracking-wide text-[#C11E20] sm:text-4xl">
              Featured Works
            </h2>
          </div>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.2em] text-[#D2CDBC] transition-colors hover:text-[#C11E20]"
          >
            View all works
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((artwork, i) => (
            <ArtworkCard
              key={artwork.id}
              artwork={artwork}
              printSizes={printSizes}
              index={i}
              rating={ratingStats[`artwork:${artwork.id}`]}
            />
          ))}
        </div>
      </section>

      {/* ─── Featured Posters ───────────────────────────────────────────────── */}
      {featuredPosters.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 sm:pb-20 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#D2CDBC]/10 pb-7 sm:flex-row sm:items-end">
            <div>
              <p className="font-display text-[10px] font-bold uppercase tracking-[0.3em] text-[#D26D6F]">
                Wall Editions · {posterSizes.length} Sizes
              </p>
              <h2 className="mt-2 font-display text-3xl font-black uppercase tracking-wide text-[#C11E20] sm:text-4xl">
                Poster Drop
              </h2>
            </div>
            <Link
              href="/posters"
              className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.2em] text-[#D2CDBC] transition-colors hover:text-[#C11E20]"
            >
              All poster editions
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {featuredPosters.map((poster, i) => (
              <PosterCard
                key={poster.id}
                poster={poster}
                sizes={posterSizes}
                index={i}
                rating={ratingStats[`poster:${poster.id}`]}
              />
            ))}
          </div>
        </section>
      )}

      {/* ─── Prints & Assurance ─────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="glass glass-edge animate-rise relative overflow-hidden rounded-3xl p-8">
            <Frame className="h-6 w-6 text-[#C11E20]" />
            <h3 className="mt-5 font-display text-xl font-extrabold uppercase tracking-wide text-[#C11E20]">
              Museum Prints
            </h3>
            <p className="mt-2 text-sm font-light leading-relaxed text-[#D2CDBC]/75">
              Every artwork is also available as an archival giclée print in five
              sizes — hand-signed, embossed, and printed on 310gsm museum rag.
            </p>
            <p className="mt-4 font-display text-[11px] font-bold uppercase tracking-[0.24em] text-[#D26D6F]">
              From {printSizes[0] ? `A5 to ${printSizes[printSizes.length - 1].label}` : "A5 to A1"}
            </p>
          </div>

          <div className="glass glass-edge animate-rise relative overflow-hidden rounded-3xl p-8" style={{ animationDelay: "0.1s" }}>
            <MessageCircle className="h-6 w-6 text-[#C11E20]" />
            <h3 className="mt-5 font-display text-xl font-extrabold uppercase tracking-wide text-[#C11E20]">
              WhatsApp Buying
            </h3>
            <p className="mt-2 text-sm font-light leading-relaxed text-[#D2CDBC]/75">
              Add originals, prints and posters to your bag, tap{" "}
              <span className="font-bold text-[#D2CDBC]">Buy Now</span>, and confirm
              the order with the studio directly in chat — payment & shipping
              handled personally.
            </p>
          </div>

          <div className="glass glass-edge animate-rise relative overflow-hidden rounded-3xl p-8" style={{ animationDelay: "0.2s" }}>
            <ShieldCheck className="h-6 w-6 text-[#C11E20]" />
            <h3 className="mt-5 font-display text-xl font-extrabold uppercase tracking-wide text-[#C11E20]">
              Collector Promise
            </h3>
            <p className="mt-2 text-sm font-light leading-relaxed text-[#D2CDBC]/75">
              Signed Certificate of Authenticity with every piece, insured
              worldwide shipping, and museum-grade protective crating.
            </p>
            <p className="mt-4 font-display text-[11px] font-bold uppercase tracking-[0.24em] text-[#D26D6F]">
              {publicConfig.studioCity}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
