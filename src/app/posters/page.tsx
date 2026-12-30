import React from "react";
import Link from "next/link";
import { ArrowRight, Frame, Layers, Sparkles } from "lucide-react";
import {
  getAllPostersCached,
  getActivePosterSizesCached,
  getAllReviewStatsCached,
} from "@/lib/catalog";
import { PosterCard } from "@/components/PosterCard";
import { formatPrice, getPrintPrice } from "@/lib/currency";

export const revalidate = 300;

export const metadata = {
  title: "Poster Editions — Fasi Arts",
  description:
    "Bold collector wall posters from Fasi Studio. Choose your size, add to bag, and confirm your order on WhatsApp.",
};

export default async function PostersPage() {
  const [posters, sizes, reviewStats] = await Promise.all([
    getAllPostersCached(),
    getActivePosterSizesCached(),
    getAllReviewStatsCached(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {/* Hero */}
      <section className="glass glass-edge animate-rise relative overflow-hidden rounded-3xl p-7 sm:p-12">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#C11E20]/18 blur-3xl" />
        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-5">
            <p className="inline-flex items-center gap-2 font-display text-[10px] font-bold uppercase tracking-[0.3em] text-[#D26D6F]">
              <Sparkles className="h-3.5 w-3.5" />
              Fasi Studio · Wall Editions
            </p>
            <h1 className="font-display text-4xl font-black uppercase leading-[1.02] tracking-tight text-[#C11E20] sm:text-6xl">
              Posters that
              <br />
              <span className="text-[#D26D6F]">command the room.</span>
            </h1>
            <p className="text-sm font-light leading-relaxed text-[#D2CDBC]/80 sm:text-base">
              Museum-grade archival poster editions in bold, gallery-ready
              compositions. Pick a size, add to your bag, and confirm every detail
              with us directly on WhatsApp.
            </p>
          </div>
          <div className="glass-soft w-full max-w-xs space-y-3 rounded-2xl p-5">
            <p className="font-display text-[10px] font-bold uppercase tracking-[0.24em] text-[#D26D6F]">
              Available Sizes
            </p>
            {sizes.map((s) => (
              <div key={s.id} className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#D2CDBC]">{s.label}</span>
                <span className="font-display font-bold text-[#C11E20]">
                  {formatPrice(getPrintPrice(s, "INR"), "INR")} / {formatPrice(getPrintPrice(s, "USD"), "USD")}
                </span>
              </div>
            ))}
            <p className="border-t border-[#D2CDBC]/10 pt-3 text-[10px] font-light text-[#D2CDBC]/55">
              Switch currency in the top bar · ₹ INR / $ USD
            </p>
          </div>
        </div>
      </section>

      {/* Size / assurance strip */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { icon: Layers, title: "Archival Matte Stock", sub: "240–310gsm · fade resistant" },
          { icon: Frame, title: "Ready to Frame", sub: "Clean borders · gallery standards" },
          { icon: Sparkles, title: "Same Buy Flow", sub: "Bag → Buy → WhatsApp confirm" },
        ].map((item, i) => (
          <div
            key={item.title}
            className="glass-soft animate-rise flex items-center gap-4 rounded-2xl p-5"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <item.icon className="h-5 w-5 shrink-0 text-[#C11E20]" />
            <div>
              <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#D2CDBC]">
                {item.title}
              </p>
              <p className="mt-0.5 text-[11px] font-light text-[#D2CDBC]/60">{item.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="mt-16 flex flex-col justify-between gap-4 border-b border-[#D2CDBC]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-display text-[10px] font-bold uppercase tracking-[0.3em] text-[#D26D6F]">
            {posters.length} Editions
          </p>
          <h2 className="mt-2 font-display text-3xl font-black uppercase tracking-wide text-[#C11E20]">
            The Poster Collection
          </h2>
        </div>
        <Link
          href="/gallery"
          className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.2em] text-[#D2CDBC] transition-colors hover:text-[#C11E20]"
        >
          Explore originals &amp; prints
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {posters.map((poster, i) => (
          <PosterCard
            key={poster.id}
            poster={poster}
            sizes={sizes}
            index={i}
            rating={reviewStats[`poster:${poster.id}`]}
          />
        ))}
      </div>
    </div>
  );
}
