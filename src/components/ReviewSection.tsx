"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, MessageSquareQuote, Star, Upload, X } from "lucide-react";
import type { Review } from "@/db/schema";
import type { ReviewSummary } from "@/lib/catalog";

const MEDIA_URL_RE = /^\/api\/media\/[a-f0-9-]{36}\.webp$/i;

export function ReviewSection({
  productKind,
  productId,
  productTitle,
  initial,
}: {
  productKind: "artwork" | "poster";
  productId: number;
  productTitle: string;
  initial: ReviewSummary;
}) {
  const [summary, setSummary] = useState<ReviewSummary>(initial);
  const [openForm, setOpenForm] = useState(false);
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    setUploading(true);
    try {
      const remaining = Math.max(0, 3 - images.length);
      for (const file of Array.from(files).slice(0, remaining)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/reviews/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok || !MEDIA_URL_RE.test(data.imageUrl || "")) {
          setError(data.error || "Could not upload image.");
          break;
        }
        setImages((prev) => (prev.length < 3 ? [...prev, data.imageUrl] : prev));
      }
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productKind,
          productId,
          authorName,
          rating,
          comment,
          images,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not post your feedback.");
        return;
      }
      setSummary({
        reviews: data.reviews as Review[],
        average: data.average,
        count: data.count,
        breakdown: data.breakdown,
      });
      setAuthorName("");
      setComment("");
      setImages([]);
      setRating(5);
      setOpenForm(false);
      setSuccess(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="glass glass-edge rounded-3xl p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#D2CDBC]/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-2 font-display text-[10px] font-bold uppercase tracking-[0.28em] text-[#D26D6F]">
            <MessageSquareQuote className="h-3.5 w-3.5" />
            Collectors&apos; Voices
          </p>
          <h2 className="mt-2 font-display text-xl font-black uppercase tracking-wide text-[#C11E20] sm:text-2xl">
            Ratings &amp; Feedback
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setOpenForm((v) => !v)}
          className="glass-red rounded-full px-5 py-2.5 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-[#D2CDBC] transition-all hover:shadow-[0_0_22px_-6px_rgba(193,30,32,0.8)]"
        >
          {openForm ? "Close form" : "Write a review"}
        </button>
      </div>

      {/* Rating summary */}
      <div className="mt-6 grid grid-cols-1 gap-8 rounded-2xl bg-[#131313]/35 p-5 sm:grid-cols-12 sm:items-center">
        <div className="sm:col-span-4 sm:text-center">
          <p className="font-display text-5xl font-black text-[#C11E20]">
            {summary.count > 0 ? summary.average.toFixed(1) : "—"}
          </p>
          <div className="mt-2 flex items-center justify-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`h-4 w-4 ${
                  n <= Math.round(summary.average)
                    ? "fill-[#C11E20] text-[#C11E20]"
                    : "text-[#D2CDBC]/25"
                }`}
              />
            ))}
          </div>
          <p className="mt-2 font-display text-[10px] font-bold uppercase tracking-[0.2em] text-[#D2CDBC]/55">
            {summary.count} {summary.count === 1 ? "review" : "reviews"}
          </p>
        </div>
        <div className="space-y-1.5 sm:col-span-8">
          {summary.breakdown.map((count, i) => {
            const star = 5 - i;
            const pct = summary.count ? (count / summary.count) * 100 : 0;
            return (
              <div key={star} className="flex items-center gap-3">
                <span className="w-8 font-display text-[10px] font-bold text-[#D2CDBC]/70">
                  {star} ★
                </span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#D2CDBC]/12">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: i * 0.06 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#C11E20] to-[#D26D6F]"
                  />
                </div>
                <span className="w-6 text-right font-display text-[10px] font-bold text-[#D2CDBC]/45">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {success && (
        <p className="mt-4 rounded-xl border border-[#D26D6F]/40 bg-[#C11E20]/10 px-4 py-2.5 text-xs text-[#D2CDBC]">
          Thank you — your feedback on {productTitle} is now live.
        </p>
      )}

      {/* Review form */}
      <AnimatePresence>
        {openForm && (
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-5 space-y-4 overflow-hidden rounded-2xl border border-[#D26D6F]/25 bg-[#394249]/25 p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-[10px] font-bold uppercase tracking-[0.22em] text-[#D26D6F]">
                Your impression of {productTitle}
              </p>
              <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onMouseEnter={() => setHoverRating(n)}
                    onClick={() => setRating(n)}
                    aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
                    className="p-0.5 transition-transform hover:scale-115"
                  >
                    <Star
                      className={`h-6 w-6 transition-colors ${
                        n <= (hoverRating || rating)
                          ? "fill-[#C11E20] text-[#C11E20]"
                          : "text-[#D2CDBC]/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your name *"
              className="field rounded-2xl"
            />
            <textarea
              required
              minLength={4}
              maxLength={1000}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us about the piece, the packaging, or how it looks on your wall..."
              className="field resize-none rounded-2xl"
            />

            {/* Photo feedback */}
            <div className="flex flex-wrap items-center gap-3">
              <label className="glass-soft inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 font-display text-[10px] font-bold uppercase tracking-[0.16em] text-[#D2CDBC] transition-colors hover:border-[#C11E20]/50 hover:text-[#C11E20]">
                <ImagePlus className="h-3.5 w-3.5" />
                {uploading ? "Uploading..." : "Add photos (max 3)"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploading || images.length >= 3}
                  onChange={(e) => handleFiles(e.target.files)}
                  className="hidden"
                />
              </label>
              {images.map((url) => (
                <div key={url} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt="Feedback photo"
                    className="h-14 w-14 rounded-xl border border-[#D2CDBC]/20 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((x) => x !== url))}
                    aria-label="Remove photo"
                    className="absolute -right-1.5 -top-1.5 rounded-full bg-[#C11E20] p-0.5 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            {error && <p className="text-xs text-[#D26D6F]">{error}</p>}
            <button
              type="submit"
              disabled={submitting || uploading}
              className="sheen relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#C11E20] px-6 py-3 font-display text-[11px] font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#D26D6F] disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" />
              {submitting ? "Posting..." : "Post feedback"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Review cards */}
      {summary.reviews.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {summary.reviews.map((r) => {
            const imgs: string[] = (() => {
              try {
                const parsed = JSON.parse(r.imagesJson);
                return Array.isArray(parsed) ? parsed.filter((x) => MEDIA_URL_RE.test(x)) : [];
              } catch {
                return [];
              }
            })();
            return (
              <article key={r.id} className="glass-soft rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-xs font-extrabold uppercase tracking-wide text-[#D2CDBC]">
                    {r.authorName}
                  </p>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-3 w-3 ${
                          n <= r.rating
                            ? "fill-[#C11E20] text-[#C11E20]"
                            : "text-[#D2CDBC]/20"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-xs font-light leading-relaxed text-[#D2CDBC]/80">
                  {r.comment}
                </p>
                {imgs.length > 0 && (
                  <div className="mt-3 flex gap-2">
                    {imgs.map((url) => (
                      <button
                        key={url}
                        type="button"
                        onClick={() => setLightbox(url)}
                        className="overflow-hidden rounded-xl border border-[#D2CDBC]/15 transition-transform hover:scale-105"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt="Collector photo" className="h-16 w-16 object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <p className="mt-6 text-center text-xs font-light text-[#D2CDBC]/55">
          Be the first collector to share your impression of {productTitle}.
        </p>
      )}

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close photo"
              className="glass-soft absolute right-5 top-5 rounded-full p-2.5 text-[#D2CDBC]"
            >
              <X className="h-5 w-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightbox}
              alt="Collector feedback"
              className="max-h-[88vh] max-w-[90vw] rounded-2xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
