"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";

const SLIDES = [
  {
    url: "https://images.pexels.com/photos/23514982/pexels-photo-23514982.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    credit: "Mist over a tropical rainforest canopy",
  },
  {
    url: "https://images.pexels.com/photos/3309785/pexels-photo-3309785.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    credit: "Humpback whale breaching, Pacific Ocean",
  },
  {
    url: "https://images.pexels.com/photos/12829679/pexels-photo-12829679.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    credit: "Coral reef communities, underwater",
  },
  {
    url: "https://images.pexels.com/photos/36530920/pexels-photo-36530920.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
    credit: "Bengal tiger on a forest track, Karnataka",
  },
];

interface Suggestion {
  slug: string;
  commonName: string;
  scientificName: string;
  categorySlug: string;
}

export default function Hero() {
  const router = useRouter();
  const [slide, setSlide] = useState(0);
  const [q, setQ] = useState("");
  const [sugs, setSugs] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [totals, setTotals] = useState({ kingdoms: 15, species: 40 });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => d?.totals && setTotals(d.totals))
      .catch(() => {});
  }, []);

  const onType = (v: string) => {
    setQ(v);
    if (timer.current) clearTimeout(timer.current);
    if (v.trim().length < 2) {
      setSugs([]);
      setOpen(false);
      return;
    }
    timer.current = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(v.trim())}`)
        .then((r) => r.json())
        .then((d) => {
          setSugs(d.results ?? []);
          setOpen(true);
        })
        .catch(() => {});
    }, 220);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : "/explore");
  };

  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
      {/* backdrop */}
      <div className="absolute inset-0">
        <AnimatePresence>
          <motion.div
            key={slide}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={SLIDES[slide].url}
              alt=""
              className="h-full w-full object-cover animate-kenburns"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-black/55" />
        <div className="vignette-bottom absolute inset-0" />
      </div>

      {/* content */}
      <div className="page-shell relative z-10 flex flex-1 flex-col justify-end pb-10 pt-32 text-white">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="text-[11px] uppercase tracking-[0.4em] text-white/70"
        >
          A digital natural-history museum
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-balance mt-4 max-w-4xl text-[13vw] font-semibold leading-[0.95] tracking-tight md:text-[6.5rem]"
        >
          Every living thing, <em className="font-light">one atlas.</em>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 max-w-xl text-[15px] leading-relaxed text-white/75"
        >
          From monarch wings to blue-whale hearts, sequoia giants to vanishing
          worlds — explore Earth&apos;s biodiversity in English, मराठी &amp; Latin,
          with science-grade dossiers on every species.
        </motion.p>

        {/* search */}
        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-9 w-full max-w-2xl"
        >
          <div className="flex items-center gap-2 rounded-full border border-white/25 bg-black/40 py-2 pl-6 pr-2 backdrop-blur-xl transition-colors focus-within:border-white/50">
            <Search size={17} className="shrink-0 text-white/60" />
            <input
              value={q}
              onChange={(e) => onType(e.target.value)}
              onFocus={() => sugs.length && setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 180)}
              placeholder="Try “bengal tiger”, “कमळ”, “Danaus plexippus”…"
              className="h-10 w-full bg-transparent text-[15px] text-white placeholder:text-white/45 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-accent px-6 py-2.5 text-[13px] font-semibold tracking-wide text-accent-ink transition-transform hover:scale-[1.03]"
            >
              Explore
            </button>
          </div>
          {open && sugs.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-line bg-raised shadow-2xl shadow-black/60">
              {sugs.map((s) => (
                <Link
                  key={s.slug}
                  href={`/species/${s.slug}`}
                  className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-card"
                >
                  <span>
                    <span className="block text-[14px] text-ink">{s.commonName}</span>
                    <span className="latin block text-[12px] text-dim">{s.scientificName}</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-faint">
                    {s.categorySlug.replace("-", " ")}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </motion.form>

        {/* stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.9 }}
          className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-3 text-white/80"
        >
          {[
            [String(totals.kingdoms).padStart(2, "0"), "kingdoms of life"],
            [String(totals.species), "species dossiers"],
            ["8.7M", "species estimated on Earth"],
            ["99.9%", "of all life already lost to deep time"],
          ].map(([n, l]) => (
            <div key={l} className="flex items-baseline gap-2.5">
              <span className="font-display text-2xl font-semibold tabular text-white">{n}</span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-white/55">{l}</span>
            </div>
          ))}
        </motion.div>

        <div className="mt-10 flex items-center justify-between">
          <div className="flex gap-1.5">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                aria-label={`slide ${i + 1}`}
                onClick={() => setSlide(i)}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i === slide ? "w-8 bg-white" : "w-3 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
          <span className="hidden text-[10px] uppercase tracking-[0.2em] text-white/40 md:block">
            {SLIDES[slide].credit}
          </span>
        </div>
      </div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 text-white/50 lg:block"
      >
        <ChevronDown size={20} />
      </motion.div>
    </section>
  );
}
