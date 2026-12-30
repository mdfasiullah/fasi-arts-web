"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, MessageCircle, ShoppingBag, Trash2, X } from "lucide-react";
import { useGallery, type BagLine } from "./GalleryProvider";
import { formatPrice } from "@/lib/currency";
import { WhatsAppConfirmModal } from "./WhatsAppConfirmModal";

type Step = "review" | "details";

interface ConfirmData {
  orderRef: string;
  whatsappUrl: string;
  whatsappMessage: string;
  estimatedTotal: number;
}

export function BagDrawer() {
  const { bag, currency, removeLine, clearBag, isBagOpen, setIsBagOpen } = useGallery();

  const [step, setStep] = useState<Step>("review");
  const [customerName, setCustomerName] = useState("");
  const [customerCity, setCustomerCity] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmData, setConfirmData] = useState<ConfirmData | null>(null);

  const priceOf = (line: BagLine) =>
    currency === "USD" ? line.priceUsd : line.priceInr;

  const total = bag.reduce((sum, line) => sum + priceOf(line), 0);

  const closeDrawer = () => {
    setIsBagOpen(false);
    setStep("review");
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bag.length === 0) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: bag.map((l) => ({
            artworkId: l.artworkId,
            posterId: l.posterId,
            variant: l.variant,
            printSizeId: l.printSizeId,
          })),
          customerName,
          customerCity,
          currency,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place the order. Please try again.");
        return;
      }
      setConfirmData({
        orderRef: data.orderRef,
        whatsappUrl: data.whatsappUrl,
        whatsappMessage: data.whatsappMessage,
        estimatedTotal: data.estimatedTotal,
      });
      clearBag();
      closeDrawer();
      setCustomerName("");
      setCustomerCity("");
      setNote("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isBagOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm"
              onClick={closeDrawer}
            />
            <div className="fixed inset-0 z-50 flex justify-end">
              <motion.aside
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 260 }}
                className="glass glass-edge flex h-full w-full max-w-md flex-col !rounded-l-3xl !rounded-r-none border-y-0 border-l-0 border-r-0"
                style={{ background: "linear-gradient(160deg, rgba(19,19,19,0.92), rgba(57,66,73,0.85))" }}
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[#D2CDBC]/12 px-6 py-5">
                  <div className="flex items-center gap-3">
                    <span className="glass-red flex h-9 w-9 items-center justify-center rounded-full">
                      <ShoppingBag className="h-4 w-4 text-[#D26D6F]" />
                    </span>
                    <div>
                      <h2 className="font-display text-base font-extrabold uppercase tracking-[0.18em] text-[#C11E20]">
                        Your Bag
                      </h2>
                      <p className="font-display text-[10px] font-bold uppercase tracking-[0.24em] text-[#D26D6F]">
                        {bag.length} {bag.length === 1 ? "item" : "items"}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    aria-label="Close bag"
                    className="glass-soft rounded-full p-2 text-[#D2CDBC]/70 transition-colors hover:text-[#C11E20]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Steps indicator */}
                {bag.length > 0 && (
                  <div className="flex items-center gap-3 px-6 pt-5">
                    {(["review", "details"] as Step[]).map((s, i) => (
                      <React.Fragment key={s}>
                        <span
                          className={`font-display text-[10px] font-bold uppercase tracking-[0.22em] ${
                            step === s ? "text-[#C11E20]" : "text-[#D2CDBC]/40"
                          }`}
                        >
                          {i + 1}. {s === "review" ? "Review" : "Your Details"}
                        </span>
                        {i === 0 && (
                          <span className="h-[2px] flex-1 rounded-full bg-[#D2CDBC]/15" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}

                {/* Body */}
                <div className="flex-1 overflow-y-auto px-6 py-5">
                  {bag.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                      <span className="glass-soft flex h-16 w-16 items-center justify-center rounded-full">
                        <ShoppingBag className="h-7 w-7 text-[#D26D6F]/70" />
                      </span>
                      <p className="font-display text-lg font-extrabold uppercase tracking-widest text-[#C11E20]">
                        Empty bag
                      </p>
                      <p className="max-w-[240px] text-xs font-light leading-relaxed text-[#D2CDBC]/60">
                        Add an original, a museum print or a wall poster — then buy in one tap via WhatsApp.
                      </p>
                    </div>
                  ) : step === "review" ? (
                    <AnimatePresence initial={false}>
                      <ul className="space-y-4">
                        {bag.map((line) => (
                          <motion.li
                            key={line.key}
                            layout
                            initial={{ opacity: 0, x: 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -32 }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                            className="glass-soft relative flex gap-4 overflow-hidden rounded-2xl p-3"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={line.imageUrl}
                              alt={line.title}
                              className="h-24 w-20 rounded-xl border border-[#D2CDBC]/15 object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="font-display text-[9px] font-bold uppercase tracking-[0.26em] text-[#D26D6F]">
                                {line.catalogNumber}
                              </p>
                              <p className="truncate font-display text-sm font-extrabold uppercase tracking-wide text-[#D2CDBC]">
                                {line.title}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] font-light text-[#D2CDBC]/65">
                                {line.variantLabel}
                              </p>
                              <p className="mt-1.5 font-display text-base font-extrabold text-[#C11E20]">
                                {formatPrice(priceOf(line), currency)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeLine(line.key)}
                              aria-label={`Remove ${line.title}`}
                              className="self-start rounded-full p-1.5 text-[#D2CDBC]/45 transition-colors hover:text-[#C11E20]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </motion.li>
                        ))}
                      </ul>
                    </AnimatePresence>
                  ) : (
                    <motion.form
                      id="bag-checkout-form"
                      onSubmit={handlePlaceOrder}
                      initial={{ opacity: 0, x: 32 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="space-y-4"
                    >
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
                        placeholder="City & country (for shipping)"
                        className="field rounded-2xl"
                      />
                      <textarea
                        rows={3}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Framing preference or a question (optional)"
                        className="field resize-none rounded-2xl"
                      />
                      {error && (
                        <p className="rounded-xl border border-[#C11E20]/40 bg-[#C11E20]/10 px-3 py-2 text-xs text-[#D26D6F]">
                          {error}
                        </p>
                      )}
                    </motion.form>
                  )}
                </div>

                {/* Footer CTA */}
                {bag.length > 0 && (
                  <div className="border-t border-[#D2CDBC]/12 p-6">
                    <div className="mb-4 flex items-end justify-between">
                      <span className="font-display text-[10px] font-bold uppercase tracking-[0.24em] text-[#D2CDBC]/60">
                        Total · {currency}
                      </span>
                      <span className="font-display text-2xl font-extrabold text-[#C11E20]">
                        {formatPrice(total, currency)}
                      </span>
                    </div>

                    {step === "review" ? (
                      <motion.button
                        whileHover={{ scale: 1.015 }}
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        onClick={() => setStep("details")}
                        className="sheen animate-pulse-glow relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#C11E20] px-6 py-4 font-display text-sm font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#D26D6F]"
                      >
                        Buy Now
                        <ArrowRight className="h-4 w-4" />
                      </motion.button>
                    ) : (
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setStep("review")}
                          className="glass-soft flex items-center justify-center gap-1.5 rounded-full px-5 py-4 font-display text-xs font-bold uppercase tracking-widest text-[#D2CDBC]"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          Back
                        </button>
                        <motion.button
                          whileTap={{ scale: 0.97 }}
                          type="submit"
                          form="bag-checkout-form"
                          disabled={submitting}
                          className="sheen relative flex-1 overflow-hidden rounded-full bg-[#C11E20] px-6 py-4 font-display text-sm font-black uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#D26D6F] disabled:opacity-60"
                        >
                          <MessageCircle className="mr-2 inline h-4 w-4 text-[#4ADE80]" />
                          {submitting ? "Placing order..." : "Place Order"}
                        </motion.button>
                      </div>
                    )}

                    <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10px] font-light tracking-wide text-[#D2CDBC]/50">
                      <Check className="h-3 w-3 text-[#D26D6F]" />
                      No payment online — confirmed & paid securely via WhatsApp
                    </p>
                  </div>
                )}
              </motion.aside>
            </div>
          </>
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
    </>
  );
}
