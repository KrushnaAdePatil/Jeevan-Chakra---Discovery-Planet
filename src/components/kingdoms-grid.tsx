"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import CategoryIcon from "./category-icon";
import type { Category } from "@/lib/types";

type Cat = Category & { speciesCount?: number };

export default function KingdomsGrid() {
  const [cats, setCats] = useState<Cat[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCats(d.categories ?? []))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  if (!loaded) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-2xl border border-line bg-card" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cats.map((c, i) => (
        <motion.div
          key={c.slug}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.7, delay: Math.min(i * 0.05, 0.4), ease: [0.22, 1, 0.36, 1] }}
          className={i % 7 === 0 ? "lg:col-span-2" : ""}
        >
          <Link
            href={`/category/${c.slug}`}
            className="card-hover group relative block h-full min-h-56 overflow-hidden rounded-2xl border border-line"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={c.image ?? ""}
              alt={c.name}
              loading="lazy"
              className="frame-img absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-black/55 transition-colors duration-500 group-hover:bg-black/45" />
            <div className="vignette-bottom absolute inset-0" />
            <div className="relative flex h-full min-h-56 flex-col justify-between p-6 text-white">
              <div className="flex items-start justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/30 backdrop-blur">
                  <CategoryIcon name={c.icon} size={17} />
                </span>
                <ArrowUpRight
                  size={18}
                  className="-translate-x-1 translate-y-1 opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.28em] text-white/60">
                  {c.estSpecies}
                </p>
                <h3 className="font-display mt-1.5 text-2xl font-semibold tracking-tight">
                  {c.name}
                  {c.marathiName && <span className="ml-2.5 text-[15px] font-normal text-white/70">{c.marathiName}</span>}
                </h3>
                <p className="mt-1.5 max-w-md text-[12.5px] leading-relaxed text-white/65">{c.tagline}</p>
                <p className="mt-3 text-[10.5px] uppercase tracking-[0.22em] text-accent">
                  {c.speciesCount ?? 0} dossiers
                </p>
              </div>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
