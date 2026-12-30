import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { publicConfig } from "@/lib/env";

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-[#D2CDBC]/10">
      <div className="glass-soft border-x-0 border-b-0">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="font-display text-3xl font-black uppercase tracking-[0.12em] text-[#C11E20]">
                {publicConfig.siteName}
              </p>
              <p className="mt-4 max-w-sm text-sm font-light leading-relaxed text-[#D2CDBC]/80">
                Bold original paintings and archival museum prints — handcrafted,
                signed, and delivered worldwide. Buy in your currency, confirm on
                WhatsApp.
              </p>
              <p className="mt-5 font-display text-[11px] font-bold uppercase tracking-[0.28em] text-[#D26D6F]">
                {publicConfig.studioCity}
              </p>
            </div>

            <div className="md:col-span-3">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.28em] text-[#D26D6F]">
                Gallery
              </p>
              <ul className="mt-5 space-y-3 text-sm">
                <li>
                  <Link
                    href="/gallery"
                    className="inline-flex items-center gap-1 text-[#D2CDBC]/85 transition-colors hover:text-[#C11E20]"
                  >
                    Full Collection <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1 text-[#D2CDBC]/85 transition-colors hover:text-[#C11E20]"
                  >
                    Featured Exhibition <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.28em] text-[#D26D6F]">
                Concierge
              </p>
              <ul className="mt-5 space-y-3 text-sm text-[#D2CDBC]/85">
                <li>WhatsApp Direct Ordering</li>
                <li>{publicConfig.contactEmail}</li>
                <li>Instagram {publicConfig.instagramHandle}</li>
              </ul>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-[#D2CDBC]/10 pt-6 text-[11px] tracking-wider text-[#D2CDBC]/45 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {publicConfig.siteName}. All rights reserved.
            </p>
            <p className="font-display font-bold uppercase tracking-[0.3em]">
              Liquid Glass Edition
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
