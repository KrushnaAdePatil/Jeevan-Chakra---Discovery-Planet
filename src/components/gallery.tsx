"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { SpeciesImage } from "@/lib/types";

export default function Gallery({ images }: { images: SpeciesImage[] }) {
  const [idx, setIdx] = useState(0);
  const [open, setOpen] = useState(false);

  const next = useCallback(() => setIdx((i) => (i + 1) % images.length), [images.length]);
  const prev = useCallback(() => setIdx((i) => (i - 1 + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, next, prev]);

  if (!images.length) return null;
  const current = images[idx];

  return (
    <div>
      <button
        onClick={() => setOpen(true)}
        className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line bg-raised"
        aria-label="Open gallery"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={current.url} alt={current.alt} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
          <Expand size={15} />
        </span>
      </button>
      <p className="mt-2.5 text-[11px] leading-snug text-faint">
        Fig. {idx + 1} — {current.alt}
        {current.credit ? <span className="text-faint/80"> · {current.credit}</span> : null}
      </p>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {images.slice(0, 4).map((im, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={`relative aspect-[4/3] overflow-hidden rounded-lg border transition-all ${i === idx ? "border-accent" : "border-line opacity-60 hover:opacity-100"}`}
              aria-label={`figure ${i + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.url} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex flex-col bg-black/95 backdrop-blur"
            onClick={() => setOpen(false)}
          >
            <div className="flex items-center justify-between p-5">
              <span className="text-[11px] uppercase tracking-[0.25em] text-white/60">
                Fig. {idx + 1} / {images.length}
              </span>
              <button aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:border-white/50">
                <X size={17} />
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4" onClick={(e) => e.stopPropagation()}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={current.url} alt={current.alt} className="max-h-full max-w-full rounded-lg object-contain" />
              {images.length > 1 && (
                <>
                  <button onClick={prev} aria-label="Previous" className="absolute left-6 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-white/60">
                    <ChevronLeft size={18} />
                  </button>
                  <button onClick={next} aria-label="Next" className="absolute right-6 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-white/60">
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>
            <p className="mx-auto max-w-2xl px-6 pb-8 text-center text-[13px] leading-relaxed text-white/70">
              {current.alt}
              {current.credit ? <span className="text-white/40"> · {current.credit}</span> : null}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
