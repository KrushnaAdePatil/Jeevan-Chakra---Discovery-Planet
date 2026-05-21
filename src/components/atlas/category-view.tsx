"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowUp, Globe2, Heart, Search, ShieldCheck, X } from "lucide-react";
import {
  STATUS_META,
  getCategorySpecies,
  getCategorySubGroups,
  type CategoryMeta,
  type SpeciesRecord,
} from "@/data";
import SpeciesPhoto from "./species-photo";
import { prefetchBatchThumbnails } from "./use-wiki-media";
import { useFavorites } from "./use-favorites";

const REGION_OPTIONS: Array<{ id: string; label: string; regex: RegExp }> = [
  { id: "All", label: "All Regions", regex: /.*/ },
  { id: "India", label: "India & South Asia", regex: /\b(india|nepal|bhutan|sri lanka|bangladesh|pakistan|himalaya|western ghats|kerala|assam)\b/i },
  { id: "Asia", label: "East & SE Asia", regex: /\b(japan|china|korea|taiwan|thailand|vietnam|malaysia|indonesia|philippines|borneo|sumatra|asia)\b/i },
  { id: "Americas", label: "Americas", regex: /\b(usa|canada|mexico|brazil|peru|colombia|argentina|chile|costa rica|amazon|america|caribbean|andes)\b/i },
  { id: "Europe", label: "Europe & UK", regex: /\b(uk|britain|england|scotland|ireland|france|germany|spain|italy|portugal|greece|norway|sweden|finland|iceland|europe|alps|russia)\b/i },
  { id: "Africa", label: "Africa & Madagascar", regex: /\b(africa|kenya|tanzania|south africa|egypt|ethiopia|madagascar|namibia|congo|nigeria|morocco|serengeti)\b/i },
  { id: "Oceania", label: "Australia & NZ", regex: /\b(australia|new zealand|queensland|tasmania|png|new guinea|fiji|hawaii|pacific)\b/i },
  { id: "Oceans", label: "Oceans & Deep Sea", regex: /\b(ocean|sea|reef|atlantic|pacific|arctic|antarctic|abyssal|pelagic|marine)\b/i },
];

interface CategoryViewProps {
  category: CategoryMeta;
  onBack: () => void;
  onSelectSpecies: (species: SpeciesRecord) => void;
}

interface SavedCategoryState {
  scrollTop: number;
  subFilter: string;
  dietFilter: string;
  regionFilter?: string;
  statusFilter?: string;
  query: string;
}

const CATEGORY_STORAGE_KEY = "jeevan_chakra_cat_states";
const savedCategoryStates = new Map<string, SavedCategoryState>();

function loadCategoryState(slug: string): SavedCategoryState | undefined {
  if (savedCategoryStates.has(slug)) return savedCategoryStates.get(slug);
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.sessionStorage.getItem(CATEGORY_STORAGE_KEY);
    if (raw) {
      const obj = JSON.parse(raw) as Record<string, SavedCategoryState>;
      for (const [k, v] of Object.entries(obj)) {
        savedCategoryStates.set(k, v);
      }
      return savedCategoryStates.get(slug);
    }
  } catch {
    // ignore
  }
  return undefined;
}

function persistCategoryStates() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      CATEGORY_STORAGE_KEY,
      JSON.stringify(Object.fromEntries(savedCategoryStates.entries()))
    );
  } catch {
    // ignore
  }
}

export default function CategoryView({
  category,
  onBack,
  onSelectSpecies,
}: CategoryViewProps) {
  const all = useMemo(() => getCategorySpecies(category.slug), [category.slug]);
  const subGroups = useMemo(
    () => getCategorySubGroups(category.slug),
    [category.slug]
  );

  // Batch-prefetch ALL photos for this entire section in fast parallel chunks!
  useEffect(() => {
    prefetchBatchThumbnails(all.map((s) => s.wikiTitle));
  }, [all]);

  const initial = loadCategoryState(category.slug);
  const [subFilter, setSubFilter] = useState(initial?.subFilter ?? "All");
  const [dietFilter, setDietFilter] = useState(initial?.dietFilter ?? "All");
  const [regionFilter, setRegionFilter] = useState(initial?.regionFilter ?? "All");
  const [statusFilter, setStatusFilter] = useState(initial?.statusFilter ?? "All");
  const [query, setQuery] = useState(initial?.query ?? "");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    const prev = savedCategoryStates.get(category.slug);
    savedCategoryStates.set(category.slug, {
      scrollTop: prev?.scrollTop ?? 0,
      subFilter,
      dietFilter,
      regionFilter,
      statusFilter,
      query,
    });
    persistCategoryStates();
  }, [category.slug, subFilter, dietFilter, regionFilter, statusFilter, query]);

  // Resume right where the user left off when returning to or reopening this section
  useEffect(() => {
    const target = savedCategoryStates.get(category.slug)?.scrollTop ?? 0;
    if (target <= 0) return;
    const raf = requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        top: target,
        behavior: "instant" as ScrollBehavior,
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [category.slug]);

  const diets = useMemo(() => {
    const s = new Set(all.map((x) => x.diet));
    return ["All", ...Array.from(s)];
  }, [all]);

  const statuses = useMemo(() => {
    const s = new Set(all.map((x) => x.status));
    return ["All", ...Array.from(s)];
  }, [all]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const regionObj = REGION_OPTIONS.find((r) => r.id === regionFilter);
    return all.filter((s) => {
      if (subFilter !== "All" && s.subGroup !== subFilter) return false;
      if (dietFilter !== "All" && s.diet !== dietFilter) return false;
      if (statusFilter !== "All" && s.status !== statusFilter) return false;
      if (regionObj && regionObj.id !== "All") {
        const hay = `${s.name} ${s.habitat}`;
        if (!regionObj.regex.test(hay)) return false;
      }
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.scientificName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [all, subFilter, dietFilter, regionFilter, statusFilter, query]);

  return (
    <motion.div
      ref={scrollRef}
      onScroll={(e) => {
        const prev = savedCategoryStates.get(category.slug);
        savedCategoryStates.set(category.slug, {
          scrollTop: e.currentTarget.scrollTop,
          subFilter: prev?.subFilter ?? subFilter,
          dietFilter: prev?.dietFilter ?? dietFilter,
          query: prev?.query ?? query,
        });
        persistCategoryStates();
      }}
      initial={{ opacity: 0, scale: 0.96, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 1.04, y: 16 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-25 h-[100dvh] w-screen overflow-y-auto overflow-x-hidden bg-[#060b0e] text-white scroll-smooth overscroll-contain"
    >
      {/* Ambient Category Aura */}
      <div
        className="pointer-events-none fixed inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 15% 12%, ${category.accent}66, transparent 50%), radial-gradient(circle at 85% 90%, #0ea5e933, transparent 50%)`,
        }}
      />

      {/* Sticky Top Header & Filters */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060b0e]/85 backdrop-blur-2xl">
        <div className="mx-auto max-w-[1440px] px-4 py-3.5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={onBack}
                className="group flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-white/35 hover:bg-white/15 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                <span>All Sections</span>
              </button>
              <div className="min-w-0">
                <div className="flex items-baseline gap-2.5">
                  <h1 className="truncate font-display text-lg font-bold tracking-tight sm:text-2xl">
                    {category.name}
                  </h1>
                  <span className="hidden text-xs text-white/55 sm:inline">
                    {filtered.length} species
                  </span>
                </div>
                <p className="hidden truncate text-[11px] text-white/55 sm:block">
                  {category.description}
                </p>
              </div>
            </div>

            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <div className="flex items-center gap-1 rounded-full border border-white/15 bg-white/8 px-2.5 py-1.5">
                <Globe2 className="h-3.5 w-3.5 text-sky-300" />
                <select
                  aria-label="Filter by region"
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                  className="bg-transparent text-[11px] font-medium text-white outline-none cursor-pointer"
                >
                  {REGION_OPTIONS.map((r) => (
                    <option key={r.id} value={r.id} className="bg-slate-900 text-white">
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {statuses.length > 2 && (
                <div className="flex items-center gap-1 rounded-full border border-white/15 bg-white/8 px-2.5 py-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                  <select
                    aria-label="Filter by conservation status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-transparent text-[11px] font-medium text-white outline-none cursor-pointer"
                  >
                    {statuses.map((st) => (
                      <option key={st} value={st} className="bg-slate-900 text-white">
                        {st === "All"
                          ? "All Status"
                          : `${st} · ${STATUS_META[st as keyof typeof STATUS_META]?.label ?? st}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="relative flex-1 sm:w-64 sm:flex-none">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/45" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${category.name.toLowerCase()}…`}
                  className="w-full rounded-full border border-white/15 bg-white/8 py-1.5 pl-8 pr-8 text-xs text-white placeholder-white/45 outline-none transition focus:border-amber-400/70 focus:bg-white/12"
                />
                {query && (
                  <button
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {subGroups.length > 1 && (
              <>
                {["All", ...subGroups].map((sg) => (
                  <button
                    key={sg}
                    onClick={() => setSubFilter(sg)}
                    className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                      subFilter === sg
                        ? "border-amber-400 bg-amber-400 text-slate-950 font-semibold"
                        : "border-white/15 bg-white/5 text-white/75 hover:bg-white/12 hover:text-white"
                    }`}
                  >
                    {sg}
                  </button>
                ))}
                <div className="h-3.5 w-px shrink-0 bg-white/15" />
              </>
            )}

            {diets.length > 2 &&
              diets.map((d) => (
                <button
                  key={d}
                  onClick={() => setDietFilter(d)}
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider transition cursor-pointer ${
                    dietFilter === d
                      ? "border-emerald-400 bg-emerald-400/20 text-emerald-200 font-semibold"
                      : "border-white/12 bg-white/5 text-white/55 hover:text-white"
                  }`}
                >
                  {d === "All" ? "All Diets" : d}
                </button>
              ))}
          </div>
        </div>
      </header>

      {/* Smooth Scrolling Full Species Photo + Name Grid */}
      <main className="relative z-10 mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8">
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {filtered.map((s) => {
            const fav = isFavorite(s.slug);
            return (
              <div
                key={s.slug}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04] transition duration-300 hover:-translate-y-1 hover:border-amber-400/75 hover:shadow-[0_20px_40px_-18px_rgba(0,0,0,0.9)]"
              >
                <button
                  onClick={() => onSelectSpecies(s)}
                  className="flex flex-1 flex-col text-left cursor-pointer"
                >
                  <SpeciesPhoto
                    name={s.name}
                    wikiTitle={s.wikiTitle}
                    initialImage={s.image}
                    accent={category.accent}
                    className="aspect-[4/3] w-full"
                    imgClassName="group-hover:scale-110"
                  />
                  <div className="w-full bg-gradient-to-t from-black/95 via-black/80 to-black/50 px-3 py-2.5 text-center">
                    <span className="block truncate font-display text-sm font-semibold text-white group-hover:text-amber-300 transition-colors">
                      {s.name}
                    </span>
                  </div>
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(s.slug);
                  }}
                  aria-label={fav ? "Remove from saved" : "Save species"}
                  className={`absolute right-2 top-2 rounded-full p-1.5 backdrop-blur-md transition cursor-pointer ${
                    fav
                      ? "bg-black/75 text-rose-400"
                      : "bg-black/45 text-white/70 opacity-85 hover:bg-black/75 hover:text-white"
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${fav ? "fill-rose-400" : ""}`} />
                </button>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-24 text-white/50">
              <p className="text-sm">No species match your filter.</p>
              <button
                onClick={() => {
                  setSubFilter("All");
                  setDietFilter("All");
                  setRegionFilter("All");
                  setStatusFilter("All");
                  setQuery("");
                }}
                className="mt-3 rounded-full border border-white/20 px-4 py-1.5 text-xs text-white hover:bg-white/10 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-black/35">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-5 text-xs text-white/55 sm:px-8">
          <span>
            {category.name} · {filtered.length} species
          </span>
          <button
            onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/18 cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Top
          </button>
        </div>
      </footer>
    </motion.div>
  );
}
