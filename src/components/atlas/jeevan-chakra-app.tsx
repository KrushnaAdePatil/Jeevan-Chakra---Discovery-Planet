"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, Sparkles } from "lucide-react";
import {
  ALL_SPECIES,
  CATEGORIES,
  CATEGORY_MAP,
  SPECIES_BY_SLUG,
  getCategorySpecies,
  type CategoryMeta,
  type SpeciesRecord,
} from "@/data";
import EarthDiveScene from "./earth-dive-scene";
import HubView from "./hub-view";
import CategoryView from "./category-view";
import SpeciesDetailView from "./species-detail-view";

type AppStage = "landing" | "diving" | "hub" | "ascending";

const NAV_STORAGE_KEY = "jeevan_chakra_nav";

interface NavSnapshot {
  stage: AppStage;
  categorySlug: string | null;
  speciesSlug: string | null;
  returnToQuiz?: boolean;
  fromSurprise?: boolean;
}

function buildNavHash(snap: NavSnapshot): string {
  if (snap.stage !== "hub") return "#earth";
  if (snap.speciesSlug) return `#species=${encodeURIComponent(snap.speciesSlug)}`;
  if (snap.categorySlug) return `#section=${encodeURIComponent(snap.categorySlug)}`;
  return "#hub";
}

function parseNavHash(hash: string): NavSnapshot | null {
  if (!hash || hash === "#earth") return null;
  if (hash === "#hub") {
    return { stage: "hub", categorySlug: null, speciesSlug: null };
  }
  if (hash.startsWith("#section=")) {
    const slug = decodeURIComponent(hash.slice("#section=".length));
    return { stage: "hub", categorySlug: slug || null, speciesSlug: null };
  }
  if (hash.startsWith("#species=")) {
    const slug = decodeURIComponent(hash.slice("#species=".length));
    const sp = SPECIES_BY_SLUG.get(slug);
    return {
      stage: "hub",
      categorySlug: sp?.categorySlug ?? null,
      speciesSlug: slug || null,
    };
  }
  return null;
}

export default function JeevanChakraApp() {
  const [hydrated, setHydrated] = useState(false);
  const [stage, setStage] = useState<AppStage>("landing");
  const [selectedCategory, setSelectedCategory] = useState<CategoryMeta | null>(
    null
  );
  const [selectedSpecies, setSelectedSpecies] = useState<SpeciesRecord | null>(
    null
  );
  const [returnToQuiz, setReturnToQuiz] = useState(false);
  const [fromSurprise, setFromSurprise] = useState(false);
  const skipNextPushRef = useRef(false);

  const applySnapshot = useCallback((snap: NavSnapshot) => {
    if (snap.stage === "hub") {
      setStage("hub");
      setReturnToQuiz(Boolean(snap.returnToQuiz));
      setFromSurprise(Boolean(snap.fromSurprise));
      const sp = snap.speciesSlug ? SPECIES_BY_SLUG.get(snap.speciesSlug) ?? null : null;
      const catSlug = snap.categorySlug ?? sp?.categorySlug ?? null;
      setSelectedCategory(catSlug ? CATEGORY_MAP.get(catSlug) ?? null : null);
      setSelectedSpecies(sp);
    } else {
      setStage("landing");
      setSelectedCategory(null);
      setSelectedSpecies(null);
      setReturnToQuiz(false);
      setFromSurprise(false);
    }
  }, []);

  // Restore exact section/species/stage on browser refresh or URL hash
  useEffect(() => {
    let restored: NavSnapshot | null = parseNavHash(window.location.hash);
    if (!restored) {
      try {
        const raw = window.sessionStorage.getItem(NAV_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<NavSnapshot>;
          if (parsed.stage === "hub") {
            restored = {
              stage: "hub",
              categorySlug: parsed.categorySlug ?? null,
              speciesSlug: parsed.speciesSlug ?? null,
              returnToQuiz: Boolean(parsed.returnToQuiz),
              fromSurprise: Boolean(parsed.fromSurprise),
            };
          }
        }
      } catch {
        // ignore storage errors
      }
    }

    if (restored) {
      skipNextPushRef.current = true;
      applySnapshot(restored);
      window.history.replaceState(restored, "", buildNavHash(restored));
    } else {
      const initialSnap: NavSnapshot = {
        stage: "landing",
        categorySlug: null,
        speciesSlug: null,
      };
      window.history.replaceState(initialSnap, "", buildNavHash(initialSnap));
    }
    setHydrated(true);
  }, [applySnapshot]);

  // Listen to browser Back / Forward buttons across all browsers
  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      skipNextPushRef.current = true;
      const stateSnap = (e.state as NavSnapshot | null) ?? parseNavHash(window.location.hash);
      if (stateSnap) {
        applySnapshot(stateSnap);
      } else {
        applySnapshot({ stage: "landing", categorySlug: null, speciesSlug: null });
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [applySnapshot]);

  // Persist current navigation state & sync browser history for Back/Forward
  useEffect(() => {
    if (!hydrated) return;
    if (stage === "diving" || stage === "ascending") return;

    const snap: NavSnapshot = {
      stage,
      categorySlug: selectedCategory?.slug ?? null,
      speciesSlug: selectedSpecies?.slug ?? null,
      returnToQuiz,
      fromSurprise,
    };

    try {
      window.sessionStorage.setItem(NAV_STORAGE_KEY, JSON.stringify(snap));
    } catch {
      // ignore storage errors
    }

    const nextHash = buildNavHash(snap);
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }
    if (window.location.hash !== nextHash) {
      window.history.pushState(snap, "", nextHash);
    }
  }, [hydrated, stage, selectedCategory, selectedSpecies, returnToQuiz, fromSurprise]);

  const handleExploreClick = useCallback(() => {
    setStage("diving");
  }, []);

  const handleDiveComplete = useCallback(() => {
    setStage("hub");
  }, []);

  const handleAscendToEarth = useCallback(() => {
    setSelectedSpecies(null);
    setSelectedCategory(null);
    setStage("ascending");
  }, []);

  const handleAscendComplete = useCallback(() => {
    setStage("landing");
  }, []);

  const handleSelectSpecies = useCallback(
    (
      sp: SpeciesRecord,
      opts?: { fromQuiz?: boolean; fromSurprise?: boolean }
    ) => {
      const cat = CATEGORY_MAP.get(sp.categorySlug) ?? null;
      if (cat) setSelectedCategory(cat);
      setReturnToQuiz(Boolean(opts?.fromQuiz));
      setFromSurprise(Boolean(opts?.fromSurprise));
      setSelectedSpecies(sp);
    },
    []
  );

  const handleBackFromSpecies = useCallback(() => {
    setSelectedSpecies(null);
    if (returnToQuiz || fromSurprise) {
      setSelectedCategory(null);
      setReturnToQuiz(false);
      setFromSurprise(false);
    }
  }, [returnToQuiz, fromSurprise]);

  // Global Escape key navigation for effortless desktop-grade UX
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (selectedSpecies) {
        handleBackFromSpecies();
      } else if (selectedCategory) {
        setSelectedCategory(null);
      } else if (stage === "hub") {
        handleAscendToEarth();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedSpecies, selectedCategory, stage, handleAscendToEarth, handleBackFromSpecies]);

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[#02060c] text-white select-none">
      {/* Persistent Three.js Space -> Earth -> Clouds -> Birds Engine */}
      <EarthDiveScene
        mode={stage}
        onDiveComplete={handleDiveComplete}
        onAscendComplete={handleAscendComplete}
      />

      {/* LANDING OVERLAY: Massive Living Earth + Centered "Explore the Earth" */}
      <AnimatePresence>
        {hydrated && stage === "landing" && (
          <motion.div
            key="landing-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-20 flex h-[100dvh] w-screen flex-col items-center justify-between px-4 py-6 pointer-events-none sm:px-6 sm:py-8"
          >
            {/* Top Brand Header */}
            <div className="flex w-full max-w-6xl items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-amber-300/40 bg-amber-400/15 backdrop-blur-md">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                </div>
                <div>
                  <span className="font-display text-lg font-bold tracking-tight text-white">
                    Jeevan Chakra
                  </span>
                  <span className="ml-2 hidden text-[10px] uppercase tracking-[0.26em] text-sky-200/75 sm:inline">
                    Discovery Planet
                  </span>
                </div>
              </div>
              <div className="rounded-full border border-white/15 bg-black/40 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-white/75 backdrop-blur-md">
                {CATEGORIES.length} Sections · {ALL_SPECIES.length} Species
              </div>
            </div>

            {/* Centerpiece Call To Action */}
            <div className="flex flex-col items-center text-center pointer-events-auto">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.7 }}
                className="mb-3 rounded-full border border-emerald-400/30 bg-emerald-950/45 px-4 py-1 text-[11px] font-medium uppercase tracking-[0.28em] text-emerald-200 backdrop-blur-md"
              >
                One Living Planet · Every Kingdom of Life
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.8 }}
                className="max-w-3xl font-display text-5xl font-bold leading-[1.03] tracking-tight text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.85)] sm:text-7xl"
              >
                Experience Earth&rsquo;s{" "}
                <span className="bg-gradient-to-r from-amber-200 via-emerald-300 to-sky-300 bg-clip-text text-transparent">
                  Living Creation
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.7 }}
                className="mt-4 max-w-xl text-sm text-sky-100/80 drop-shadow sm:text-base"
              >
                Dive through space, clouds, and soaring birds into an interactive
                single-screen encyclopedia of mammals, birds, oceans, flora, fungi,
                microorganisms, and extinct giants.
              </motion.p>

              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.55, duration: 0.6 }}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleExploreClick}
                className="group relative mt-8 flex items-center gap-3 overflow-hidden rounded-full border border-amber-200/60 bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-300 px-9 py-4 text-sm font-bold uppercase tracking-[0.2em] text-slate-950 shadow-[0_0_55px_rgba(251,191,36,0.45)] transition hover:shadow-[0_0_75px_rgba(52,211,153,0.65)] cursor-pointer"
              >
                <Compass className="h-5 w-5 transition-transform duration-500 group-hover:rotate-90" />
                <span>Explore the Earth</span>
              </motion.button>
            </div>

            {/* Bottom Subtle Hint & Creator Credit */}
            <div className="flex flex-col items-center gap-1.5 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] uppercase tracking-[0.22em] text-white/55 sm:gap-3 sm:text-[11px]">
                <span>Move cursor to orbit</span>
                <span className="h-1 w-1 rounded-full bg-amber-300/70" />
                <span>Press Esc anytime to step back</span>
              </div>
              <p className="text-[11px] tracking-wide text-white/65">
                Created by{" "}
                <span className="golden-shimmer-text font-display text-xs font-bold tracking-wider">
                  Krushna Sudhakarrao Ade Patil
                </span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUB VIEW (16 Sections) */}
      <AnimatePresence>
        {stage === "hub" && !selectedCategory && !selectedSpecies && (
          <HubView
            key="hub-view"
            onSelectCategory={(cat) => setSelectedCategory(cat)}
            onSelectSpecies={handleSelectSpecies}
            onAscendToEarth={handleAscendToEarth}
          />
        )}
      </AnimatePresence>

      {/* CATEGORY VIEW (Photos + Names Only) */}
      <AnimatePresence>
        {stage === "hub" && selectedCategory && !selectedSpecies && (
          <CategoryView
            key={selectedCategory.slug}
            category={selectedCategory}
            onBack={() => setSelectedCategory(null)}
            onSelectSpecies={(sp) => setSelectedSpecies(sp)}
          />
        )}
      </AnimatePresence>

      {/* SPECIES DETAIL VIEW (Living Reel Video Stage + Multi-Image Gallery + Info Tabs) */}
      <AnimatePresence>
        {stage === "hub" && selectedCategory && selectedSpecies && (() => {
          const list = getCategorySpecies(selectedCategory.slug);
          const curIdx = list.findIndex((x) => x.slug === selectedSpecies.slug);
          const hasMany = list.length > 1 && curIdx >= 0;
          const prevSp = hasMany
            ? list[(curIdx - 1 + list.length) % list.length]
            : null;
          const nextSp = hasMany
            ? list[(curIdx + 1) % list.length]
            : null;
          const pickRandomOther = () => {
            if (ALL_SPECIES.length <= 1) return selectedSpecies;
            let next = selectedSpecies;
            for (let i = 0; i < 10; i++) {
              const cand = ALL_SPECIES[Math.floor(Math.random() * ALL_SPECIES.length)];
              if (cand.slug !== selectedSpecies.slug) {
                next = cand;
                break;
              }
            }
            return next;
          };

          return (
            <SpeciesDetailView
              key={selectedSpecies.slug}
              species={selectedSpecies}
              category={selectedCategory}
              backLabel={
                returnToQuiz
                  ? "Back to Quiz"
                  : fromSurprise
                    ? "All Sections"
                    : undefined
              }
              startWithPhotoPreview={fromSurprise}
              onBack={handleBackFromSpecies}
              onPrevSpecies={
                fromSurprise
                  ? () => window.history.back()
                  : prevSp
                    ? () => {
                        setFromSurprise(false);
                        setSelectedSpecies(prevSp);
                      }
                    : undefined
              }
              onNextSpecies={
                fromSurprise
                  ? () => {
                      const nextRandom = pickRandomOther();
                      handleSelectSpecies(nextRandom, { fromSurprise: true });
                    }
                  : nextSp
                    ? () => {
                        setFromSurprise(false);
                        setSelectedSpecies(nextSp);
                      }
                    : undefined
              }
            />
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
