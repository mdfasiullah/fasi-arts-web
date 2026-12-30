"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Eye, Frame, Palette } from "lucide-react";

const WALLS = [
  { id: "obsidian", label: "Obsidian", bg: "linear-gradient(155deg,#1d1d1d 0%,#131313 70%)", floor: "#0d0d0d" },
  { id: "slate", label: "Slate", bg: "linear-gradient(155deg,#4a555e 0%,#394249 70%)", floor: "#2b3238" },
  { id: "linen", label: "Linen", bg: "linear-gradient(155deg,#e2dddb 0%,#D2CDCB 75%)", floor: "#bdb6b3" },
] as const;

const FRAMES = [
  { id: "none", label: "Unframed", border: "0px", padding: "0px", ring: "none" },
  { id: "oak", label: "Warm Oak", border: "10px solid #9a7045", padding: "3px", ring: "inset 0 0 0 1px rgba(0,0,0,.35)" },
  { id: "black", label: "Gallery Black", border: "12px solid #171717", padding: "3px", ring: "inset 0 0 0 1px rgba(210,205,203,.2)" },
] as const;

/** Interactive "Style This Wall"visualiser — pure CSS liquid-glass room mockup. */
export function RoomPreview({
  imageUrl,
  title,
}: {
  imageUrl: string;
  title: string;
}) {
  const [wallId, setWallId] = useState<(typeof WALLS)[number]["id"]>("obsidian");
  const [frameId, setFrameId] = useState<(typeof FRAMES)[number]["id"]>("oak");
  const wall = WALLS.find((w) => w.id === wallId) ?? WALLS[0];
  const frame = FRAMES.find((f) => f.id === frameId) ?? FRAMES[0];

  return (
    <section className="glass glass-edge rounded-3xl p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#D2CDBC]/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-2 font-display text-[10px] font-bold uppercase tracking-[0.28em] text-[#D26D6F]">
            <Eye className="h-3.5 w-3.5" />
            Style This Wall
          </p>
          <h2 className="mt-2 font-display text-xl font-black uppercase tracking-wide text-[#C11E20] sm:text-2xl">
            Preview in your space
          </h2>
        </div>
        <p className="max-w-xs text-xs font-light leading-relaxed text-[#D2CDBC]/60">
          Switch wall tone and framing to imagine {title} on your wall before you buy.
        </p>
      </div>

      <motion.div
        layout
        transition={{ duration: 0.5 }}
        className="relative mt-6 overflow-hidden rounded-2xl border border-[#D2CDBC]/12"
        style={{ background: wall.bg }}
      >
        {/* Gallery spotlight glow */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 opacity-50"
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.16), transparent 65%)",
          }}
        />
        <div className="relative flex min-h-[320px] flex-col items-center justify-end px-6 pb-0 pt-10 sm:min-h-[380px]">
          <motion.div
            key={`${wallId}-${frameId}`}
            initial={{ opacity: 0.4, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10 w-full max-w-[240px] sm:max-w-[290px]"
            style={{
              border: frame.border,
              padding: frame.padding,
              boxShadow:
                frame.ring === "none"
                  ? "0 28px 55px -18px rgba(0,0,0,0.75), 0 8px 18px -8px rgba(0,0,0,0.5)"
                  : `${frame.ring}, 0 28px 55px -18px rgba(0,0,0,0.75)`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={title}
              className="aspect-[4/5] w-full object-cover"
            />
          </motion.div>
        </div>
        {/* Floor plane */}
        <div
          className="h-8 w-full border-t transition-colors duration-500"
          style={{ background: wall.floor, borderColor: "rgba(0,0,0,0.25)" }}
        />
      </motion.div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Palette className="h-3.5 w-3.5 text-[#D26D6F]" />
          <span className="font-display text-[10px] font-bold uppercase tracking-[0.2em] text-[#D2CDBC]/60">
            Wall
          </span>
          {WALLS.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setWallId(w.id)}
              aria-label={`Wall tone: ${w.label}`}
              className={`h-6 w-6 rounded-full border-2 transition-all ${
                wallId === w.id
                  ? "scale-110 border-[#C11E20] shadow-[0_0_12px_rgba(193,30,32,0.7)]"
                  : "border-[#D2CDBC]/30 hover:border-[#D26D6F]"
              }`}
              style={{ background: w.bg }}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Frame className="h-3.5 w-3.5 text-[#D26D6F]" />
          <span className="font-display text-[10px] font-bold uppercase tracking-[0.2em] text-[#D2CDBC]/60">
            Frame
          </span>
          {FRAMES.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFrameId(f.id)}
              className={`rounded-full px-3 py-1 font-display text-[10px] font-bold uppercase tracking-wider transition-all ${
                frameId === f.id
                  ? "bg-[#C11E20] text-white"
                  : "glass-soft text-[#D2CDBC]/70 hover:text-[#D26D6F]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
