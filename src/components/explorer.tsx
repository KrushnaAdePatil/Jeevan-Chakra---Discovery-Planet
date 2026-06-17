"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { LayoutGrid, List, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import SpeciesCard from "./species-card";
import StatusBadge from "./status-badge";
import { STATUS_META, type Category, type Species } from "@/lib/types";
import Link from "next/link";

const HABITATS = ["Forest", "Rainforest", "Ocean", "Reef", "Freshwater", "Savanna", "Mountain", "Soil", "Arctic"];
const DIETS = [
  ["herbivore", "Herbivore"],
  ["carnivore", "Carnivore"],
  ["omnivore", "Omnivore"],
  ["insectivore", "Insectivore"],
  ["piscivore", "Piscivore"],
  ["nectarivore", "Nectarivore"],
  ["filter-feeder", "Filter Feeder"],
  ["detritivore", "Detritivore"],
  ["photosynthetic", "Photosynthetic"],
];

export default function Explorer() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "all");
  const [status, setStatus] = useState(params.get("status") ?? "all");
  const [diet, setDiet] = useState(params.get("diet") ?? "all");
  const [habitat, setHabitat] = useState(params.get("habitat") ?? "all");
  const [featuredOnly, setFeaturedOnly] = useState(params.get("featured") === "true");
  const [sort, setSort] = useState("name");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [results, setResults] = useState<Species[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCats(d.categories ?? []))
      .catch(() => {});
  }, []);

  const run = useCallback(() => {
    setLoading(true);
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (category !== "all") p.set("category", category);
    if (status !== "all") p.set("status", status);
    if (diet !== "all") p.set("diet", diet);
    if (habitat !== "all") p.set("habitat", habitat);
    if (featuredOnly) p.set("featured", "true");
    p.set("sort", sort);
    p.set("limit", "120");
    fetch(`/api/species?${p.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setResults(d.species ?? []);
        setTotal(d.total ?? 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [q, category, status, diet, habitat, featuredOnly, sort]);

  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(run, 280);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
  }, [run]);

  const catName = (slug: string) => cats.find((c) => c.slug === slug)?.name;

  const reset = () => {
    setQ("");
    setCategory("all");
    setStatus("all");
    setDiet("all");
    setHabitat("all");
    setFeaturedOnly(false);
  };

  const selectCls =
    "h-10 rounded-full border border-line bg-card px-4 text-[12.5px] text-dim focus:border-line-strong focus:outline-none";

  return (
    <div className="page-shell min-h-screen pb-24 pt-12 md:pt-16">
      {/* header */}
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.35em] text-accent">The Archive</p>
          <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight md:text-6xl">
            Explore every dossier
          </h1>
          <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-dim">
            {loading ? "Walking the archive…" : (
              <>
                <span className="tabular font-semibold text-ink">{total}</span> species
                matched — filter by kingdom, habitat, diet and Red List status.
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("grid")}
            aria-label="Grid view"
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${view === "grid" ? "border-accent text-accent" : "border-line text-faint hover:text-ink"}`}
          >
            <LayoutGrid size={15} />
          </button>
          <button
            onClick={() => setView("list")}
            aria-label="List view"
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${view === "list" ? "border-accent text-accent" : "border-line text-faint hover:text-ink"}`}
          >
            <List size={15} />
          </button>
        </div>
      </div>

      {/* filter bar */}
      <div className="sticky top-16 z-30 mt-8 rounded-2xl border border-line bg-raised/90 p-3 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-52 flex-1">
            <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, Latin, मराठी…"
              className="h-10 w-full rounded-full border border-line bg-card pl-10 pr-4 text-[13px] text-ink placeholder:text-faint focus:border-line-strong focus:outline-none"
            />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectCls}>
            <option value="all">All kingdoms</option>
            {cats.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectCls}>
            <option value="all">Any status</option>
            {Object.entries(STATUS_META).map(([k, v]) => (
              <option key={k} value={k}>{k} · {v.label}</option>
            ))}
          </select>
          <select value={diet} onChange={(e) => setDiet(e.target.value)} className={selectCls}>
            <option value="all">Any diet</option>
            {DIETS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <select value={habitat} onChange={(e) => setHabitat(e.target.value)} className={selectCls}>
            <option value="all">Any habitat</option>
            {HABITATS.map((h) => (
              <option key={h} value={h}>{h}</option>
            ))}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={selectCls}>
            <option value="name">Name A–Z</option>
            <option value="recent">Recently added</option>
            <option value="status">By status</option>
          </select>
          <button
            onClick={() => setFeaturedOnly(!featuredOnly)}
            className={`flex h-10 items-center gap-1.5 rounded-full border px-4 text-[12.5px] transition-colors ${featuredOnly ? "border-accent text-accent" : "border-line text-dim hover:text-ink"}`}
          >
            <SlidersHorizontal size={13} /> Featured
          </button>
          <button
            onClick={reset}
            aria-label="Reset filters"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-faint transition-colors hover:text-ink"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* results */}
      <div className="mt-8">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl border border-line bg-card" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-line-strong py-24 text-center">
            <p className="font-display text-2xl text-ink">The trail goes quiet here</p>
            <p className="mt-2 max-w-sm text-[13px] text-dim">
              No dossiers match that combination. Loosen a filter or search a broader name.
            </p>
            <button onClick={reset} className="mt-6 rounded-full border border-line-strong px-6 py-2.5 text-[13px] text-ink transition-colors hover:border-accent hover:text-accent">
              Reset all filters
            </button>
          </div>
        ) : view === "grid" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((s, i) => (
              <SpeciesCard key={s.slug} species={s} categoryName={catName(s.categorySlug)} index={i % 8} />
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-line">
            {results.map((s) => (
              <Link
                key={s.slug}
                href={`/species/${s.slug}`}
                className="flex items-center gap-4 border-b border-line bg-card px-5 py-3.5 transition-colors last:border-b-0 hover:bg-raised"
              >
                <span className="hidden h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-raised sm:block">
                  {s.images?.[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.images[0].url} alt="" loading="lazy" className="h-full w-full object-cover" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium text-ink">{s.commonName}</span>
                  <span className="latin block truncate text-[12.5px] text-dim">{s.scientificName}</span>
                </span>
                <span className="hidden text-[11px] uppercase tracking-[0.18em] text-faint md:block">
                  {catName(s.categorySlug)}
                </span>
                <StatusBadge code={s.status} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
