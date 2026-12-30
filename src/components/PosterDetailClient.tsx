"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Maximize2,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import type { Poster, PrintSize } from "@/db/schema";
import { formatPrice, getPrintPrice } from "@/lib/currency";
import { useGallery } from "./GalleryProvider";
import { WhatsAppConfirmModal } from "./WhatsAppConfirmModal";

interface ConfirmData {
  orderRef: string;
  whatsappUrl: string;
  whatsappMessage: string;
  estimatedTotal: number;
}

export function PosterDetailClient({
  poster,
  sizes,
}: {
  poster: Poster;
  sizes: PrintSize[];
}) {
  const { currency, addLine, isLineInBag, setIsBagOpen } = useGallery();

  const [sizeId, setSizeId] = useState<number | null>(sizes[0]?.id ?? null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerCity, setCustomerCity] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmData, setConfirmData] = useState<ConfirmData | null>(null);

  const selectedSize = useMemo(
    () => sizes.find((s) => s.id === sizeId) ?? sizes[0],
    [sizes, sizeId]
  );
  if (!selectedSize) return null;

  const activePrice = getPrintPrice(selectedSize, currency);
  const bagKey = `poster-${poster.id}-poster-${selectedSize.id}`;
  const variantLabel = `Poster · ${selectedSize.label} (${selectedSize.dimensions})`;

  const handleAddToBag = () =>
    addLine({
      key: bagKey,
      artworkId: 0,
      posterId: poster.id,
      productKind: "poster",
      variant: "poster",
      printSizeId: selectedSize.id,
      slug: poster.slug,
      catalogNumber: poster.code,
      title: poster.title,
      medium: poster.theme,
      imageUrl: poster.imageUrl,
      variantLabel,
      priceInr: selectedSize.priceInr,
      priceUsd: selectedSize.priceUsd,
    });

  const handleBuyNow = () => {
    if (isLineInBag(bagKey)) {
      setIsBagOpen(true);
      return;
    }
    handleAddToBag();
  };

  const handleInstantOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: [
            {
              artworkId: 0,
              posterId: poster.id,
              variant: "poster",
              printSizeId: selectedSize.id,
            },
          ],
          customerName,
          customerCity,
          currency,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place the order.");
        return;
      }
      setConfirmData({
        orderRef: data.orderRef,
        whatsappUrl: data.whatsappUrl,
        whatsappMessage: data.whatsappMessage,
        estimatedTotal: data.estimatedTotal,
      });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Link
        href="/posters"
        className="inline-flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-[0.24em] text-[#D26D6F] transition-colors hover:text-[#C11E20]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Posters
      </Link>

      <div className="mt-9 grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
        {/* Visual */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="glass glass-edge group relative block w-full overflow-hidden rounded-3xl p-4 sm:p-6"
            aria-label="Zoom poster"
          >
            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#394249]/30">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={poster.imageUrl}
                alt={poster.title}
                className="h-full w-full object-cover transition-transform duration-[1100ms] group-hover:scale-[1.05]"
              />
            </div>
            <span className="mt-3 inline-flex items-center gap-1.5 font-display text-[10px] font-bold uppercase tracking-[0.24em] text-[#D2CDBC]/55">
              <Maximize2 className="h-3.5 w-3.5" />
              Inspect full resolution
            </span>
          </button>

          <dl className="glass-soft mt-6 grid grid-cols-2 gap-5 rounded-2xl p-5 text-xs sm:grid-cols-4">
            <div>
              <dt className="font-display text-[9px] font-bold uppercase tracking-[0.24em] text-[#D26D6F]">
                Theme
              </dt>
              <dd className="mt-1.5 font-medium text-[#D2CDBC]">{poster.theme}</dd>
            </div>
            <div>
              <dt className="font-display text-[9px] font-bold uppercase tracking-[0.24em] text-[#D26D6F]">
                Edition
              </dt>
              <dd className="mt-1.5 font-medium text-[#D2CDBC]">
                {poster.edition === "limited"
                  ? `Limited · ${poster.editionSize ?? "—"}`
                  : "Open edition"}
              </dd>
            </div>
            <div>
              <dt className="font-display text-[9px] font-bold uppercase tracking-[0.24em] text-[#D26D6F]">
                Paper
              </dt>
              <dd className="mt-1.5 font-medium text-[#D2CDBC]">Archival Matte</dd>
            </div>
            <div>
              <dt className="font-display text-[9px] font-bold uppercase tracking-[0.24em] text-[#D26D6F]">
                Authenticity
              </dt>
              <dd className="mt-1.5 font-medium text-[#D2CDBC]">Studio Seal</dd>
            </div>
          </dl>
        </motion.div>

        {/* Buy panel */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[10px] font-bold uppercase tracking-[0.28em] text-[#D26D6F]">
                {poster.code} · {poster.theme}
              </span>
              <span className="rounded-full bg-[#C11E20]/15 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.2em] text-[#D26D6F]">
                {poster.edition}
              </span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-black uppercase leading-[1.05] tracking-wide text-[#C11E20] sm:text-4xl">
              {poster.title}
            </h1>
            <p className="mt-2 inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.22em] text-[#D26D6F]">
              <Sparkles className="h-3.5 w-3.5" />
              Fasi Studio Poster Edition
            </p>
          </div>

          <p className="text-sm font-light leading-relaxed text-[#D2CDBC]/85">
            {poster.description}
          </p>
          {poster.story && (
            <p className="border-l-2 border-[#C11E20]/60 pl-4 text-xs font-light italic leading-relaxed text-[#D2CDBC]/60">
              {poster.story}
            </p>
          )}

          <div className="glass glass-edge space-y-5 rounded-3xl p-6">
            <p className="font-display text-[10px] font-bold uppercase tracking-[0.24em] text-[#D2CDBC]/60">
              Choose poster size
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {sizes.map((size) => (
                <button
                  key={size.id}
                  type="button"
                  onClick={() => setSizeId(size.id)}
                  className={`rounded-2xl p-3 text-left transition-all duration-300 ${
                    selectedSize.id === size.id
                      ? "border border-[#C11E20] bg-[#C11E20]/12 shadow-[0_0_18px_-6px_rgba(193,30,32,0.7)]"
                      : "glass-soft hover:border-[#D26D6F]/40"
                  }`}
                >
                  <p className="font-display text-sm font-extrabold text-[#D2CDBC]">
                    {size.label}
                  </p>
                  <p className="mt-0.5 text-[9px] font-light text-[#D2CDBC]/60">
                    {size.dimensions}
                  </p>
                  <p className="mt-1 font-display text-xs font-bold text-[#C11E20]">
                    {formatPrice(getPrintPrice(size, currency), currency)}
                  </p>
                </button>
              ))}
            </div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-light text-[#D2CDBC]/55">
              <Zap className="h-3 w-3 text-[#D26D6F]" />
              {selectedSize.paperStock}
            </p>

            <div className="flex items-end justify-between border-t border-[#D2CDBC]/12 pt-4">
              <div>
                <p className="font-display text-[10px] font-bold uppercase tracking-[0.24em] text-[#D2CDBC]/55">
                  Poster price · {currency}
                </p>
                <motion.p
                  key={activePrice}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-display text-3xl font-black text-[#C11E20]"
                >
                  {formatPrice(activePrice, currency)}
                </motion.p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C11E20]/12 px-3 py-1 font-display text-[9px] font-bold uppercase tracking-widest text-[#D26D6F]">
                Ships worldwide
              </span>
            </div>

            <div className="flex gap-3">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={handleBuyNow}
                className="sheen relative flex-1 overflow-hidden rounded-full bg-[#C11E20] px-6 py-3.5 font-display text-xs font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#D26D6F]"
              >
                Buy Now
              </motion.button>
              <button
                type="button"
                onClick={handleAddToBag}
                disabled={isLineInBag(bagKey)}
                className={`glass-soft flex items-center gap-1.5 rounded-full px-5 py-3.5 font-display text-xs font-bold uppercase tracking-widest transition-all ${
                  isLineInBag(bagKey)
                    ? "text-[#D26D6F]"
                    : "text-[#D2CDBC] hover:border-[#C11E20]/50 hover:text-[#C11E20]"
                }`}
              >
                {isLineInBag(bagKey) ? (
                  <>
                    <Check className="h-4 w-4" />
                    In Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Add to Bag
                  </>
                )}
              </button>
            </div>
          </div>

          <form onSubmit={handleInstantOrder} className="glass-soft space-y-3 rounded-3xl p-6">
            <p className="font-display text-[10px] font-bold uppercase tracking-[0.26em] text-[#D26D6F]">
              Or order this poster instantly
            </p>
            <input
              type="text"
              required
              minLength={2}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Your full name *"
              className="field rounded-2xl"
            />
            <input
              type="text"
              value={customerCity}
              onChange={(e) => setCustomerCity(e.target.value)}
              placeholder="City & country"
              className="field rounded-2xl"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Framing or delivery note (optional)"
              className="field rounded-2xl"
            />
            {error && <p className="text-xs text-[#D26D6F]">{error}</p>}
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#C11E20]/50 bg-[#C11E20]/10 px-6 py-3.5 font-display text-xs font-bold uppercase tracking-[0.18em] text-[#D2CDBC] transition-all hover:bg-[#C11E20]/25 disabled:opacity-60"
            >
              <MessageCircle className="h-4 w-4 text-[#4ADE80]" />
              {submitting ? "Placing..." : "Order on WhatsApp"}
            </motion.button>
          </form>
        </motion.div>
      </div>

      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setZoomOpen(false)}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close zoom"
              className="glass-soft absolute right-5 top-5 rounded-full p-2.5 text-[#D2CDBC]"
            >
              <X className="h-5 w-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              src={poster.imageUrl}
              alt={poster.title}
              className="max-h-[90vh] max-w-[92vw] rounded-2xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {confirmData && (
        <WhatsAppConfirmModal
          open={true}
          onClose={() => setConfirmData(null)}
          orderRef={confirmData.orderRef}
          whatsappUrl={confirmData.whatsappUrl}
          whatsappMessage={confirmData.whatsappMessage}
          estimatedTotal={confirmData.estimatedTotal}
          currency={currency}
        />
      )}
    </div>
  );
}
