"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useGallery } from "./GalleryProvider";
import { publicConfig } from "@/lib/env";

const NAV_LINKS = [
  { href: "/", label: "Exhibition" },
  { href: "/gallery", label: "Collection" },
  { href: "/posters", label: "Posters" },
];

export function Navbar() {
  const pathname = usePathname();
  const { currency, toggleCurrency, bag, setIsBagOpen } = useGallery();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40">
      <div className="glass-soft border-x-0 border-t-0">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand — bold Montserrat red wordmark */}
          <Link href="/" className="group flex items-center gap-2">
            <span className="font-display text-xl font-black uppercase tracking-[0.14em] text-[#C11E20] transition-all duration-300 group-hover:drop-shadow-[0_0_12px_rgba(193,30,32,0.55)] sm:text-2xl">
              {publicConfig.siteName}
            </span>
            <span className="hidden font-display text-[10px] font-bold uppercase tracking-[0.3em] text-[#D26D6F] sm:block">
              Art Studio
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative font-display text-[11px] font-bold uppercase tracking-[0.22em] transition-colors duration-300 ${
                    active ? "text-[#D2CDBC]" : "text-[#D26D6F] hover:text-[#D2CDBC]"
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute -bottom-2 left-0 right-0 h-[2px] rounded-full bg-[#C11E20] shadow-[0_0_10px_rgba(193,30,32,0.8)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleCurrency}
              aria-label={`Switch currency (currently ${currency})`}
              title="Switch ₹ INR / $ USD"
              className="glass-soft relative overflow-hidden px-3 py-1.5 font-display text-[11px] font-bold tracking-wider transition-all duration-300 hover:border-[#D26D6F]/50"
            >
              <span
                className={
                  currency === "INR"
                    ? "text-[#C11E20] drop-shadow-[0_0_6px_rgba(193,30,32,0.6)]"
                    : "text-[#D2CDBC]/50"
                }
              >
                ₹ INR
              </span>
              <span className="mx-1 text-[#D2CDBC]/30">/</span>
              <span
                className={
                  currency === "USD"
                    ? "text-[#C11E20] drop-shadow-[0_0_6px_rgba(193,30,32,0.6)]"
                    : "text-[#D2CDBC]/50"
                }
              >
                $ USD
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              aria-label="Open bag"
              className="glass-red relative flex items-center gap-2 px-3.5 py-1.5 font-display text-[11px] font-bold uppercase tracking-widest text-[#D2CDBC] transition-all duration-300 hover:shadow-[0_0_28px_-6px_rgba(193,30,32,0.7)]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Bag</span>
              <AnimatePresence>
                {bag.length > 0 && (
                  <motion.span
                    key={bag.length}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C11E20] px-1 font-display text-[10px] font-black text-white"
                  >
                    {bag.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="p-2 text-[#D2CDBC] md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="glass mx-3 mt-2 rounded-2xl p-4 md:hidden"
            aria-label="Mobile"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block border-b border-[#D2CDBC]/10 py-3 font-display text-sm font-bold uppercase tracking-[0.2em] text-[#D2CDBC] last:border-0 hover:text-[#C11E20]"
              >
                {link.label}
              </Link>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
