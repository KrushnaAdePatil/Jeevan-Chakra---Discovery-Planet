import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Database, Dna, Globe2, Leaf, Server } from "lucide-react";
import Reveal from "@/components/reveal";

export const metadata: Metadata = {
  title: "About the Project",
  description:
    "JeevSrushti is a museum-grade biodiversity encyclopedia — its mission, its data sources, and the engineering behind it.",
};

const SOURCES = [
  ["IUCN Red List", "Conservation status for every dossier — the global authority on extinction risk."],
  ["GBIF", "Global Biodiversity Information Facility — taxonomy and occurrence conventions."],
  ["Catalogue of Life", "The classification backbone: kingdom → phylum → class → order → family → genus → species."],
  ["Encyclopedia of Life", "Trait, habitat and natural-history references."],
  ["Pexels community", "Field photography from wildlife photographers worldwide, individually credited."],
];

const STACK = [
  ["Next.js (App Router)", "Server-rendered pages, REST API routes in /api — the HTML you see is generated server-side, like a classic Python/Django site, but with React components."],
  ["PostgreSQL + Drizzle ORM", "A relational schema (categories, species) queried with SQL under the hood — every concept maps 1:1 to the MySQL you already know."],
  ["TypeScript", "Static types across the whole stack — seed data, API responses and UI props share one Species type."],
  ["Tailwind CSS + Framer Motion", "Utility-first styling with a design-token theme (dark & light), plus physics-based page and scroll animations."],
  ["tsx seed script", "src/db/seed.ts populates the database — the same pattern as a Python manage.py loaddata or a manual INSERT script."],
];

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <section className="page-shell max-w-4xl py-16 md:py-24">
        <Reveal>
          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.35em] text-accent">
            <Leaf size={13} /> About
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <h1 className="font-display text-balance mt-5 text-4xl font-semibold leading-[1.1] tracking-tight md:text-6xl">
            जीवसृष्टी — <span className="latin font-light">JeevSrushti</span>, “the creation of life”.
          </h1>
        </Reveal>
        <Reveal delay={0.12}>
          <p className="mt-7 max-w-2xl text-[15px] leading-[1.85] text-dim">
            This is a digital natural-history museum: a curated, always-growing
            encyclopedia of Earth&apos;s species. Each dossier is written like a
            museum plate — verified taxonomy, physical records, diet, habitat,
            behaviour, reproduction and conservation — and every page honours
            the trilingual tradition of Indian field guides with common names
            in English, मराठी and हिंदी alongside the Latin.
          </p>
        </Reveal>
        <Reveal delay={0.18}>
          <p className="mt-4 max-w-2xl text-[15px] leading-[1.85] text-dim">
            Science estimates 8.7 million eukaryotic species share this planet;
            roughly two million are described, and 99.9% of everything that ever
            lived is already gone. This project starts with the species every
            student should know — and grows, dossier by dossier, toward the
            whole tree of life.
          </p>
        </Reveal>
      </section>

      <section className="border-t border-line bg-raised">
        <div className="page-shell max-w-4xl py-16">
          <Reveal>
            <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-faint">
              <BookOpen size={13} /> Where the knowledge comes from
            </p>
          </Reveal>
          <div className="mt-8 space-y-5">
            {SOURCES.map(([name, desc], i) => (
              <Reveal key={name} delay={i * 0.04}>
                <div className="flex gap-5">
                  <span className="font-display mt-1 text-[13px] tabular text-accent/80">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-[15px] font-semibold text-ink">{name}</h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-dim">{desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="page-shell max-w-4xl py-16">
        <Reveal>
          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-faint">
            <Server size={13} /> For the engineers
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 className="font-display mt-4 text-3xl font-semibold tracking-tight">
            How this archive is built
          </h2>
        </Reveal>
        <div className="mt-8 space-y-5">
          {STACK.map(([name, desc], i) => (
            <Reveal key={name} delay={i * 0.04}>
              <div className="flex gap-5">
                <span className="font-display mt-1 text-[13px] tabular text-accent/80">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold text-ink">{name}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-dim">{desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-12 grid gap-4 rounded-3xl border border-line bg-card p-8 sm:grid-cols-3">
            {[
              [Database, "Relational schema", "categories · species — JSONB fields hold taxonomy, profiles, sections and galleries."],
              [Globe2, "REST endpoints", "/api/species · /api/categories · /api/search — filterable, documented, server-side."],
              [Dna, "Trilingual data", "english · मराठी · हिंदी · lati̇n names stored per dossier, rendered natively."],
            ].map(([Icon, t, d]) => {
              const I = Icon as typeof Database;
              return (
                <div key={t as string}>
                  <I size={18} className="text-accent" />
                  <h4 className="mt-3 text-[14px] font-semibold text-ink">{t as string}</h4>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-dim">{d as string}</p>
                </div>
              );
            })}
          </div>
        </Reveal>

        <Reveal delay={0.14}>
          <div className="mt-14 rounded-3xl border border-line bg-raised p-8 text-center md:p-12">
            <h3 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
              The trail continues
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-[13.5px] leading-relaxed text-dim">
              On the roadmap: user sightings &amp; photo uploads, AI species
              identification from photographs, interactive distribution maps,
              and seasonal field guides for Indian biodiversity hotspots.
            </p>
            <Link
              href="/explore"
              className="group mt-7 inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3 text-[13px] font-semibold text-accent-ink transition-transform hover:scale-[1.03]"
            >
              Enter the archive
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
