"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Copy, ExternalLink, MessageCircle, X } from "lucide-react";
import { formatPrice, type CurrencyCode } from "@/lib/currency";

interface WhatsAppConfirmModalProps {
  open: boolean;
  onClose: () => void;
  orderRef: string;
  whatsappUrl: string;
  whatsappMessage: string;
  estimatedTotal: number;
  currency: CurrencyCode;
}

export function WhatsAppConfirmModal({
  open,
  onClose,
  orderRef,
  whatsappUrl,
  whatsappMessage,
  estimatedTotal,
  currency,
}: WhatsAppConfirmModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-confirm-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.94, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 24, scale: 0.96, filter: "blur(6px)" }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="glass glass-edge relative w-full max-w-lg overflow-hidden rounded-3xl p-7 sm:p-9"
          >
            <button
              onClick={onClose}
              aria-label="Close confirmation dialog"
              className="glass-soft absolute right-4 top-4 rounded-full p-2 text-[#D2CDBC]/70 transition-colors hover:text-[#C11E20]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5 flex items-center gap-3">
              <span className="glass-red flex h-10 w-10 items-center justify-center rounded-full">
                <MessageCircle className="h-5 w-5 text-[#D26D6F]" />
              </span>
              <span className="font-display text-[10px] font-bold uppercase tracking-[0.28em] text-[#D26D6F]">
                Order Locked · {orderRef}
              </span>
            </div>

            <h3
              id="wa-confirm-title"
              className="font-display text-2xl font-extrabold uppercase leading-tight tracking-wide text-[#C11E20] sm:text-3xl"
            >
              Almost yours.
            </h3>
            <p className="mt-2.5 text-sm font-light leading-relaxed text-[#D2CDBC]/80">
              Your order{" "}
              <strong className="font-display text-[#D2CDBC]">{orderRef}</strong> totaling{" "}
              <strong className="font-display text-[#D2CDBC]">
                {formatPrice(estimatedTotal, currency)}
              </strong>{" "}
              is saved. Open WhatsApp to confirm directly with the studio — payment
              and shipping are finalized in the chat.
            </p>

            <div className="mt-5 max-h-40 overflow-y-auto rounded-2xl border border-[#D2CDBC]/12 bg-black/35 p-4 font-body text-xs leading-relaxed whitespace-pre-wrap text-[#D2CDBC]/85">
              {whatsappMessage}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sheen relative flex-1 overflow-hidden rounded-full bg-[#C11E20] px-6 py-4 text-center font-display text-sm font-bold uppercase tracking-widest text-white transition-all duration-300 hover:bg-[#D26D6F] hover:shadow-[0_0_36px_-4px_rgba(193,30,32,0.85)]"
              >
                Open WhatsApp & Confirm
                <ExternalLink className="ml-2 inline h-3.5 w-3.5 opacity-70" />
              </motion.a>

              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={handleCopy}
                className="glass-soft rounded-full px-6 py-4 font-display text-sm font-bold uppercase tracking-widest text-[#D2CDBC] transition-colors hover:border-[#D26D6F]/50 hover:text-[#D26D6F]"
              >
                {copied ? (
                  <>
                    <Check className="mr-2 inline h-4 w-4 text-[#D26D6F]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 inline h-4 w-4" />
                    Copy Text
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
