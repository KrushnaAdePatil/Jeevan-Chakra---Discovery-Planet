"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUp,
  Dices,
  Globe2,
  Heart,
  HelpCircle,
  Mail,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  ALL_SPECIES,
  CATEGORIES,
  CATEGORY_GROUPS,
  SPECIES_BY_SLUG,
  getCategorySpecies,
  type CategoryMeta,
  type SpeciesRecord,
} from "@/data";
import SpeciesPhoto from "./species-photo";
import { prefetchBatchThumbnails } from "./use-wiki-media";
import { useFavorites } from "./use-favorites";
import DiscoveryQuiz from "./discovery-quiz";
import ContactModal from "./contact-modal";

interface HubViewProps {
  onSelectCategory: (cat: CategoryMeta) => void;
  onSelectSpecies: (
    sp: SpeciesRecord,
    opts?: { fromQuiz?: boolean; fromSurprise?: boolean }
  ) => void;
  onAscendToEarth: () => void;
}

const HUB_STORAGE_KEY = "jeevan_chakra_hub_state";

const savedHubState = {
  scrollTop: 0,
  groupFilter: "All",
  query: "",
  quizOpen: false,
};

function persistHubState() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(HUB_STORAGE_KEY, JSON.stringify(savedHubState));
  } catch {
    // ignore storage errors
  }
}

export default function HubView({
  onSelectCategory,
  onSelectSpecies,
  onAscendToEarth,
}: HubViewProps) {
  const [groupFilter, setGroupFilter] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = window.sessionStorage.getItem(HUB_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          Object.assign(savedHubState, parsed);
        }
      } catch {
        // ignore
      }
    }
    return savedHubState.groupFilter;
  });
  const [query, setQuery] = useState(savedHubState.query);
  const [quizOpen, setQuizOpen] = useState(savedHubState.quizOpen);
  const [contactOpen, setContactOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { favorites, isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    savedHubState.quizOpen = quizOpen;
    persistHubState();
  }, [quizOpen]);

  const savedSpeciesList = useMemo(
    () =>
      favorites
        .map((slug) => SPECIES_BY_SLUG.get(slug))
        .filter((s): s is SpeciesRecord => Boolean(s)),
    [favorites]
  );

  const handleSurpriseMe = () => {
    if (!ALL_SPECIES.length) return;
    const random = ALL_SPECIES[Math.floor(Math.random() * ALL_SPECIES.length)];
    onSelectSpecies(random, { fromSurprise: true });
  };

  useEffect(() => {
    savedHubState.groupFilter = groupFilter;
    savedHubState.query = query;
    persistHubState();
  }, [groupFilter, query]);

  // Restore exact scroll position when returning from a section
  useEffect(() => {
    const target = savedHubState.scrollTop;
    if (target <= 0) return;
    const raf = requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        top: target,
        behavior: "instant" as ScrollBehavior,
      });
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  // Batch-prefetch ALL 24 section cover photos instantaneously!
  useEffect(() => {
    prefetchBatchThumbnails(
      CATEGORIES.map((c) => c.wikiCover).filter((x): x is string => Boolean(x))
    );
  }, []);

  const visibleCategories = useMemo(() => {
    if (groupFilter === "All") return CATEGORIES;
    return CATEGORIES.filter((c) => c.group === groupFilter);
  }, [groupFilter]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return ALL_SPECIES.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.scientificName.toLowerCase().includes(q) ||
        s.diet.toLowerCase().includes(q)
    ).slice(0, 60);
  }, [query]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.04 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      ref={scrollRef}
      onScroll={(e) => {
        savedHubState.scrollTop = e.currentTarget.scrollTop;
        persistHubState();
      }}
      className="fixed inset-0 z-20 h-[100dvh] w-screen overflow-y-auto overflow-x-hidden bg-[#060b0f] text-white scroll-smooth overscroll-contain"
    >
      {/* Ambient Biosphere Glow */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(circle at 12% 10%, rgba(16,185,129,0.2), transparent 42%), radial-gradient(circle at 88% 15%, rgba(56,189,248,0.18), transparent 42%), radial-gradient(circle at 50% 95%, rgba(245,158,11,0.14), transparent 45%)",
        }}
      />

      {/* Sticky Luxury Frosted Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060b0f]/82 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={onAscendToEarth}
              className="group flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-500/15 px-3.5 py-1.5 text-xs font-medium text-sky-100 transition hover:border-sky-300 hover:bg-sky-500/25 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              <Globe2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to Earth</span>
            </button>

            <div>
              <h1 className="font-display text-lg font-bold tracking-tight sm:text-xl">
                Jeevan Chakra <span className="text-amber-300">· Discovery Planet</span>
              </h1>
              <p className="text-[10px] uppercase tracking-[0.22em] text-white/55">
                {CATEGORIES.length} Master Sections · {ALL_SPECIES.length} Species · All 7 Kingdoms
              </p>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <button
              onClick={handleSurpriseMe}
              className="flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:border-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
            >
              <Dices className="h-3.5 w-3.5" />
              <span>Surprise Me</span>
            </button>
            <button
              onClick={() => setQuizOpen(true)}
              className="flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:border-amber-300 hover:bg-amber-500/25 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span>Quiz</span>
            </button>
            <button
              onClick={() => setContactOpen(true)}
              className="flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 transition hover:border-sky-300 hover:bg-sky-500/25 cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Contact</span>
            </button>
            <div className="relative flex-1 sm:w-72 sm:flex-none">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/45" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any species, flower, virus, dinosaur…"
                className="w-full rounded-full border border-white/15 bg-white/8 py-2 pl-9 pr-9 text-xs text-white placeholder-white/45 outline-none transition focus:border-amber-400/70 focus:bg-white/12"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Group Tabs */}
        {!query && (
          <div className="border-t border-white/5 bg-black/20">
            <div className="mx-auto flex max-w-[1440px] items-center gap-2 overflow-x-auto px-4 py-2.5 no-scrollbar sm:px-8">
              {["All", ...CATEGORY_GROUPS, "Saved"].map((g) => (
                <button
                  key={g}
                  onClick={() => setGroupFilter(g)}
                  className={`shrink-0 flex items-center gap-1.5 rounded-full border px-4 py-1 text-[11px] font-medium transition cursor-pointer ${
                    groupFilter === g
                      ? "border-amber-400 bg-amber-400 text-slate-950 font-semibold shadow-[0_0_20px_rgba(251,191,36,0.3)]"
                      : "border-white/12 bg-white/5 text-white/75 hover:bg-white/12 hover:text-white"
                  }`}
                >
                  {g === "Saved" && <Heart className="h-3 w-3 fill-rose-400 text-rose-400" />}
                  <span>
                    {g === "All"
                      ? `All ${CATEGORIES.length} Kingdoms & Sections`
                      : g === "Saved"
                        ? `Saved (${savedSpeciesList.length})`
                        : g}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Professional Scrolling Grid */}
      <main className="relative z-10 mx-auto max-w-[1440px] px-4 py-6 sm:px-8 sm:py-8">
        {query ? (
          <div>
            <p className="mb-4 text-xs text-white/60">
              Showing <span className="font-semibold text-white">{searchResults.length}</span> matches for{" "}
              <span className="font-semibold text-amber-300">&ldquo;{query}&rdquo;</span>
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {searchResults.map((sp) => (
                <button
                  key={sp.slug}
                  onClick={() => onSelectSpecies(sp)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04] transition duration-300 hover:-translate-y-1 hover:border-amber-400/80 hover:shadow-2xl cursor-pointer"
                >
                  <SpeciesPhoto
                    name={sp.name}
                    wikiTitle={sp.wikiTitle}
                    initialImage={sp.image}
                    className="aspect-[4/3] w-full"
                    imgClassName="group-hover:scale-110"
                  />
                  <div className="w-full bg-black/80 px-3 py-2.5 text-center">
                    <span className="block truncate font-display text-sm font-semibold text-white group-hover:text-amber-300">
                      {sp.name}
                    </span>
                    <span className="block truncate text-[10px] text-white/45">
                      {sp.diet}
                    </span>
                  </div>
                </button>
              ))}
              {searchResults.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-24 text-white/50">
                  <Sparkles className="mb-2 h-6 w-6 text-amber-300/60" />
                  <p className="text-sm">No matching species found.</p>
                </div>
              )}
            </div>
          </div>
        ) : groupFilter === "Saved" ? (
          <div>
            <p className="mb-4 text-xs text-white/60">
              Your Saved Collection ·{" "}
              <span className="font-semibold text-white">{savedSpeciesList.length}</span> species
            </p>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {savedSpeciesList.map((sp) => (
                <div
                  key={sp.slug}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04] transition duration-300 hover:-translate-y-1 hover:border-amber-400/80 hover:shadow-2xl"
                >
                  <button
                    onClick={() => onSelectSpecies(sp)}
                    className="flex flex-1 flex-col text-left cursor-pointer"
                  >
                    <SpeciesPhoto
                      name={sp.name}
                      wikiTitle={sp.wikiTitle}
                      initialImage={sp.image}
                      className="aspect-[4/3] w-full"
                      imgClassName="group-hover:scale-110"
                    />
                    <div className="w-full bg-black/80 px-3 py-2.5 text-center">
                      <span className="block truncate font-display text-sm font-semibold text-white group-hover:text-amber-300">
                        {sp.name}
                      </span>
                      <span className="block truncate text-[10px] text-white/45">
                        {sp.diet}
                      </span>
                    </div>
                  </button>
                  <button
                    onClick={() => toggleFavorite(sp.slug)}
                    aria-label="Remove from saved"
                    className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-rose-400 backdrop-blur-md transition hover:bg-black cursor-pointer"
                  >
                    <Heart className={`h-3.5 w-3.5 ${isFavorite(sp.slug) ? "fill-rose-400" : ""}`} />
                  </button>
                </div>
              ))}
              {savedSpeciesList.length === 0 && (
                <div className="col-span-full flex flex-col items-center justify-center py-24 text-white/50">
                  <Heart className="mb-2 h-6 w-6 text-rose-300/60" />
                  <p className="text-sm">No saved species yet. Tap Save inside any species to collect it here!</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {visibleCategories.map((cat, idx) => {
              const count = getCategorySpecies(cat.slug).length;
              return (
                <motion.button
                  key={cat.slug}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.36,
                    delay: Math.min(idx * 0.025, 0.35),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={() => onSelectCategory(cat)}
                  className="group relative flex aspect-[16/10] w-full flex-col justify-end overflow-hidden rounded-2xl border border-white/14 bg-slate-900 text-left transition duration-300 hover:-translate-y-1 hover:border-amber-300/80 hover:shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)] cursor-pointer"
                >
                  <div className="absolute inset-0">
                    <SpeciesPhoto
                      name={cat.name}
                      wikiTitle={cat.wikiCover ?? cat.name}
                      accent={cat.accent}
                      className="h-full w-full"
                      imgClassName="opacity-85 group-hover:scale-110 group-hover:opacity-100"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(4,9,13,0.12) 0%, rgba(4,9,13,0.48) 54%, rgba(4,9,13,0.94) 100%)",
                      }}
                    />
                  </div>

                  <div className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 text-[10px] font-semibold text-white/95 backdrop-blur-md">
                    {count} species
                  </div>

                  <div className="relative z-10 p-4">
                    <span
                      className="mb-1.5 inline-block h-1.5 w-7 rounded-full transition-all group-hover:w-12"
                      style={{ backgroundColor: cat.accent }}
                    />
                    <h2 className="font-display text-lg font-bold leading-tight text-white group-hover:text-amber-300 transition-colors">
                      {cat.name}
                    </h2>
                    <p className="mt-0.5 truncate text-[11px] text-white/70">
                      {cat.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </main>

      {/* Clean Museum-Grade Footer */}
      <footer className="relative z-10 mt-6 border-t border-white/10 bg-black/35">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-white/55 sm:px-8">
          <div>
            <span className="font-display font-semibold text-white">Jeevan Chakra</span>
            <span className="ml-2">
              — {CATEGORIES.length} Master Sections · {ALL_SPECIES.length} Species Catalogued Across Earth&rsquo;s Living &amp; Ancient Kingdoms
            </span>
            <p className="mt-1 text-[11px] text-white/65">
              Created by{" "}
              <span className="golden-shimmer-text font-display text-xs font-bold tracking-wider">
                Krushna Sudhakarrao Ade Patil
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setContactOpen(true)}
              className="flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-3.5 py-1.5 text-xs font-medium text-sky-200 transition hover:bg-sky-500/25 cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Contact Us</span>
            </button>
            <button
              onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-white/18 cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              Back to Top
            </button>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {quizOpen && (
          <DiscoveryQuiz
            onClose={() => setQuizOpen(false)}
            onOpenSpecies={(sp) => onSelectSpecies(sp, { fromQuiz: true })}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {contactOpen && (
          <ContactModal onClose={() => setContactOpen(false)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
