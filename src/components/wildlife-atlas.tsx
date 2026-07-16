"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Bird, PawPrint, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import StatusBadge from "./status-badge";
import type { Species } from "@/lib/types";

type WildGroup = "mammals" | "birds";

const COPY: Record<WildGroup, { eyebrow: string; title: string; description: string; image: string }> = {
  mammals: {
    eyebrow: "Warm-blooded wanderers",
    title: "Animals with stories written in fur.",
    description: "Meet the large, the elusive and the extraordinary—from forest predators to ocean giants—through field notes, taxonomy and conservation data.",
    image: "https://images.pexels.com/photos/36530920/pexels-photo-36530920.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=1500",
  },
  birds: {
    eyebrow: "Masters of the open sky",
    title: "Birds: living links to the dinosaurs.",
    description: "Follow feathered lives across forest canopies, mountain thermals and wetlands, with vivid natural-history dossiers for every species in the archive.",
    image: "https://images.pexels.com/photos/16907861/pexels-photo-16907861.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1000&w=1500",
  },
};

export default function WildlifeAtlas({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState<WildGroup>("mammals");
  const [records, setRecords] = useState<Species[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/species?category=${active}&limit=12`)
      .then((r) => r.json())
      .then((data) => setRecords(data.species ?? []))
      .catch(() => setRecords([]))
      .finally(() => setLoading(false));
  }, [active]);

  const feature = useMemo(() => records[0], [records]);
  const rest = records.slice(1, compact ? 4 : 7);
  const copy = COPY[active];

  return (
    <section className={compact ? "" : "page-shell py-20 md:py-28"}>
      <div className="wildlife-panel overflow-hidden rounded-[2rem] border border-line bg-raised">
        <div className="grid lg:grid-cols-[.92fr_1.08fr]">
          <div className="relative min-h-[30rem] overflow-hidden p-7 md:p-10 lg:min-h-[42rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.03 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={copy.image} alt="" className="h-full w-full object-cover" />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-black/10" />
            <div className="relative z-10 flex h-full min-h-[25rem] flex-col justify-between text-white">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/20 px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] backdrop-blur">
                  <Sparkles size={12} className="text-accent" /> Curated field guide
                </span>
                <span className="font-display text-3xl italic text-white/50">0{active === "mammals" ? "1" : "2"}</span>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-white/65">{copy.eyebrow}</p>
                <h2 className="font-display mt-3 max-w-md text-4xl font-semibold leading-[1.04] tracking-tight md:text-5xl">{copy.title}</h2>
                <p className="mt-4 max-w-md text-[14px] leading-relaxed text-white/72">{copy.description}</p>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col p-6 md:p-9 lg:p-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-accent">Wildlife collections</p>
                <p className="mt-2 text-[13px] text-dim">Choose a trail, then open a complete dossier.</p>
              </div>
              <div className="flex rounded-full border border-line bg-card p-1">
                {(["mammals", "birds"] as const).map((group) => {
                  const selected = active === group;
                  const Icon = group === "mammals" ? PawPrint : Bird;
                  return (
                    <button key={group} onClick={() => setActive(group)} className={`relative flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-medium capitalize transition-colors ${selected ? "text-accent-ink" : "text-dim hover:text-ink"}`}>
                      {selected && <motion.span layoutId="wildlife-tab" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                      <Icon size={13} className="relative" /> <span className="relative">{group}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {loading ? (
              <div className="mt-6 grid flex-1 gap-3 sm:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <div className="h-32 animate-pulse rounded-2xl bg-card" key={i} />)}</div>
            ) : feature ? (
              <AnimatePresence mode="wait">
                <motion.div key={active} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.42 }} className="mt-6 flex flex-1 flex-col">
                  <Link href={`/species/${feature.slug}`} className="group relative overflow-hidden rounded-2xl border border-line bg-card">
                    <div className="flex min-h-44">
                      <div className="relative w-[42%] overflow-hidden">
                        {feature.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={feature.images[0].url} alt={feature.images[0].alt} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                        ) : null}
                        <div className="absolute left-3 top-3"><StatusBadge code={feature.status} /></div>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.22em] text-faint">Featured dossier</p>
                          <h3 className="font-display mt-2 text-2xl font-semibold leading-tight text-ink">{feature.commonName}</h3>
                          <p className="latin mt-1 text-[13px] text-dim">{feature.scientificName}</p>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-accent">Read the field file <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" /></span>
                      </div>
                    </div>
                  </Link>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {rest.map((sp, i) => <Link href={`/species/${sp.slug}`} key={sp.slug} className="group flex min-w-0 items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition hover:border-line-strong hover:bg-card">
                      <span className="font-display text-sm text-accent/75">{String(i + 1).padStart(2, "0")}</span>
                      <span className="min-w-0"><span className="block truncate text-[12.5px] font-medium text-ink">{sp.commonName}</span><span className="latin block truncate text-[11px] text-faint">{sp.scientificName}</span></span>
                    </Link>)}
                  </div>
                  <Link href={`/category/${active}`} className="link-line mt-auto inline-flex w-fit items-center gap-1.5 pt-6 text-[13px] text-dim hover:text-ink">Explore every {active} dossier <ArrowRight size={14} /></Link>
                </motion.div>
              </AnimatePresence>
            ) : <div className="flex flex-1 items-center justify-center text-center text-[13px] text-dim">Dossiers are being catalogued for this collection.</div>}
          </div>
        </div>
      </div>
    </section>
  );
}
