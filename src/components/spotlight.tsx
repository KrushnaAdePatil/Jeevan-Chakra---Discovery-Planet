"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Quote } from "lucide-react";
import StatusBadge from "./status-badge";
import type { Species } from "@/lib/types";

export default function Spotlight() {
  const [sp, setSp] = useState<Species | null>(null);
  const [pool, setPool] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/species?featured=true&limit=60")
      .then((r) => r.json())
      .then((d) => {
        const list: Species[] = d.species ?? [];
        if (list.length) {
          const day = Math.floor(Date.now() / 86400000);
          setSp(list[day % list.length]);
          setPool(list.length);
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  if (!loaded) {
    return <div className="h-[32rem] animate-pulse rounded-3xl border border-line bg-card" />;
  }
  if (!sp) return null;

  const image = sp.images?.[0];

  return (
    <div className="grid overflow-hidden rounded-3xl border border-line bg-card lg:grid-cols-[1.15fr_1fr]">
      <div className="relative min-h-80 overflow-hidden lg:min-h-[34rem]">
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.url} alt={image.alt} className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="vignette absolute inset-0 lg:hidden" />
        <div className="absolute left-5 top-5">
          <StatusBadge code={sp.status} size="md" glow />
        </div>
        {image?.credit && (
          <span className="absolute bottom-4 left-5 text-[10px] uppercase tracking-[0.18em] text-white/60">
            Photo · {image.credit}
          </span>
        )}
      </div>
      <div className="flex flex-col justify-center p-7 md:p-10 lg:p-12">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="flex items-center gap-2 text-[11px] uppercase tracking-[0.32em] text-accent"
        >
          <Quote size={12} /> Species of the day
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.08 }}
          className="font-display mt-3 text-4xl font-semibold tracking-tight md:text-5xl"
        >
          {sp.commonName}
        </motion.h2>
        <p className="latin mt-2 text-lg text-dim">{sp.scientificName}</p>
        {sp.epithet && <p className="mt-4 text-[13.5px] italic leading-relaxed text-dim">“{sp.epithet}”</p>}
        <p className="mt-4 line-clamp-5 text-[14px] leading-relaxed text-dim">{sp.description}</p>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-5">
          {(sp.profile ?? []).slice(0, 3).map((p) => (
            <div key={p.label}>
              <p className="text-[10px] uppercase tracking-[0.18em] text-faint">{p.label}</p>
              <p className="mt-1 text-[13px] font-medium leading-snug text-ink">{p.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            href={`/species/${sp.slug}`}
            className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-[13px] font-semibold text-accent-ink transition-transform hover:scale-[1.03]"
          >
            Open the dossier
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link href="/explore?featured=true" className="link-line text-[13px] text-dim hover:text-ink">
            All {pool} featured species
          </Link>
        </div>
      </div>
    </div>
  );
}
