"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { CurrencyCode } from "@/lib/currency";
import type { OrderVariant } from "@/db/schema";

/** One selectable line in the bag: ORIGINAL, museum PRINT, or POSTER. */
export interface BagLine {
  /** Unique bag key: artworkId-variant-printSizeId or posterId-poster-printSizeId */
  key: string;
  artworkId: number;
  posterId?: number;
  productKind: "artwork" | "poster";
  variant: OrderVariant;
  printSizeId?: number;
  slug: string;
  catalogNumber: string;
  title: string;
  medium: string;
  imageUrl: string;
  /** Display label: "Original · 24 × 36 in" or "Poster · 18 × 24 in" */
  variantLabel: string;
  priceInr: number;
  priceUsd: number;
}

interface GalleryContextValue {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  toggleCurrency: () => void;
  bag: BagLine[];
  addLine: (line: BagLine) => void;
  removeLine: (key: string) => void;
  clearBag: () => void;
  isLineInBag: (key: string) => boolean;
  isBagOpen: boolean;
  setIsBagOpen: (open: boolean) => void;
}

const GalleryContext = createContext<GalleryContextValue | null>(null);

const CURRENCY_KEY = "fasi_currency_v2";
const BAG_KEY = "fasi_bag_v3";

export function GalleryProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("INR");
  const [bag, setBag] = useState<BagLine[]>([]);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCurrency = localStorage.getItem(CURRENCY_KEY);
      if (savedCurrency === "USD" || savedCurrency === "INR") {
        setCurrencyState(savedCurrency);
      }
      const savedBag = localStorage.getItem(BAG_KEY);
      if (savedBag) {
        const parsed = JSON.parse(savedBag);
        if (Array.isArray(parsed)) setBag(parsed);
      }
    } catch {
      // storage unavailable — continue with defaults
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CURRENCY_KEY, currency);
    } catch {}
  }, [currency, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(bag));
    } catch {}
  }, [bag, hydrated]);

  const setCurrency = (c: CurrencyCode) => setCurrencyState(c);
  const toggleCurrency = () =>
    setCurrencyState((prev) => (prev === "INR" ? "USD" : "INR"));

  const addLine = (line: BagLine) => {
    setBag((prev) => {
      if (prev.some((x) => x.key === line.key)) return prev;
      return [...prev, line];
    });
    setIsBagOpen(true);
  };

  const removeLine = (key: string) => {
    setBag((prev) => prev.filter((x) => x.key !== key));
  };

  const clearBag = () => setBag([]);
  const isLineInBag = (key: string) => bag.some((x) => x.key === key);

  return (
    <GalleryContext.Provider
      value={{
        currency,
        setCurrency,
        toggleCurrency,
        bag,
        addLine,
        removeLine,
        clearBag,
        isLineInBag,
        isBagOpen,
        setIsBagOpen,
      }}
    >
      {children}
    </GalleryContext.Provider>
  );
}

export function useGallery() {
  const ctx = useContext(GalleryContext);
  if (!ctx) {
    throw new Error("useGallery must be used inside GalleryProvider");
  }
  return ctx;
}
