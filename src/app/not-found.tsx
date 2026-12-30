import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-display text-[10px] font-bold uppercase tracking-[0.34em] text-[#D26D6F]">
        Gallery Room 404
      </p>
      <h1 className="mt-4 font-display text-6xl font-black uppercase tracking-wide text-[#C11E20] drop-shadow-[0_0_30px_rgba(193,30,32,0.4)]">
        Empty Wall.
      </h1>
      <p className="mt-5 max-w-md text-sm font-light leading-relaxed text-[#D2CDBC]/70">
        This piece may have found its collector, or the address is wrong. The
        full collection is one tap away.
      </p>
      <Link
        href="/gallery"
        className="sheen animate-pulse-glow relative mt-9 overflow-hidden rounded-full bg-[#C11E20] px-8 py-4 font-display text-sm font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#D26D6F]"
      >
        <ArrowLeft className="mr-2 inline h-4 w-4" />
        Browse Collection
      </Link>
    </div>
  );
}
