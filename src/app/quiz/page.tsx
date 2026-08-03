"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Award, Check, FlaskConical, RotateCcw, X } from "lucide-react";
import StatusBadge from "@/components/status-badge";
import type { Species } from "@/lib/types";

const TOTAL_ROUNDS = 10;

interface Round {
  target: Species;
  options: Species[];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildRounds(pool: Species[]): Round[] {
  const withImages = pool.filter((s) => (s.images ?? []).length > 0);
  const targets = shuffle(withImages).slice(0, TOTAL_ROUNDS);
  return targets.map((t) => {
    const decoys = shuffle(withImages.filter((s) => s.slug !== t.slug)).slice(0, 3);
    return { target: t, options: shuffle([t, ...decoys]) };
  });
}

export default function QuizPage() {
  const [pool, setPool] = useState<Species[]>([]);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/species?limit=200")
      .then((r) => r.json())
      .then((d) => {
        const list: Species[] = d.species ?? [];
        setPool(list);
        setRounds(buildRounds(list));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const current = rounds[round];

  const pick = (slug: string) => {
    if (picked) return;
    setPicked(slug);
    if (slug === current?.target.slug) {
      setScore((s) => s + 1);
      setStreak((s) => {
        const n = s + 1;
        setBest((b) => Math.max(b, n));
        return n;
      });
    } else {
      setStreak(0);
    }
  };

  const nextRound = () => {
    if (round + 1 >= TOTAL_ROUNDS) setDone(true);
    else {
      setRound((r) => r + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setRounds(buildRounds(pool));
    setRound(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setBest(0);
    setDone(false);
  };

  const rank = useMemo(() => {
    if (score <= 3) return { title: "Seedling Observer", note: "Every naturalist starts with a single field trip. Wander the archive and return." };
    if (score <= 6) return { title: "Trail Tracker", note: "Solid field instincts — the wild is starting to introduce itself to you." };
    if (score <= 8) return { title: "Field Naturalist", note: "Impressive. You read habitats like pages of a field journal." };
    return { title: "Chief Naturalist", note: "Museum-grade memory. The archive tips its hat to you." };
  }, [score]);

  if (loading) {
    return (
      <main className="page-shell flex min-h-[70vh] flex-col items-center justify-center gap-4 py-24">
        <FlaskConical size={28} className="animate-pulse text-accent" />
        <p className="text-[13px] text-dim">Setting out the specimen tray…</p>
      </main>
    );
  }

  return (
    <main className="page-shell min-h-screen py-12 md:py-16">
      {!done && current && (
        <>
          <div className="mx-auto max-w-3xl text-center">
            <p className="flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.35em] text-accent">
              <FlaskConical size={13} /> The Field Quiz
            </p>
            <div className="mt-6 flex items-center justify-center gap-6 text-[12px] text-faint">
              <span>Round <span className="tabular text-ink">{round + 1}</span> / {TOTAL_ROUNDS}</span>
              <span>Score <span className="tabular text-accent">{score}</span></span>
              <span>Streak <span className="tabular text-ink">{streak}</span></span>
            </div>
            <div className="mt-3 h-1 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-accent transition-all duration-700"
                style={{ width: `${((round + (picked ? 1 : 0)) / TOTAL_ROUNDS) * 100}%` }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={round}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-10 max-w-3xl"
            >
              <div className="overflow-hidden rounded-3xl border border-line bg-card">
                <div className="relative aspect-[16/9] bg-raised">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={current.target.images?.[0]?.url}
                    alt="Mystery species"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6 md:p-8">
                  <h1 className="font-display text-center text-2xl font-semibold tracking-tight md:text-3xl">
                    Identify this species
                  </h1>
                  <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {current.options.map((o) => {
                      const isTarget = o.slug === current.target.slug;
                      const isPicked = picked === o.slug;
                      return (
                        <button
                          key={o.slug}
                          onClick={() => pick(o.slug)}
                          disabled={!!picked}
                          className={`rounded-2xl border px-5 py-4 text-left transition-all duration-300 ${
                            picked
                              ? isTarget
                                ? "border-[#5FA65B] bg-[#5FA65B]/10"
                                : isPicked
                                  ? "border-[#C9403B] bg-[#C9403B]/10"
                                  : "border-line opacity-45"
                              : "border-line hover:border-line-strong hover:bg-raised"
                          }`}
                        >
                          <span className="flex items-center justify-between gap-3">
                            <span>
                              <span className="block text-[14.5px] font-medium text-ink">{o.commonName}</span>
                              <span className="latin mt-0.5 block text-[12.5px] text-dim">{o.scientificName}</span>
                            </span>
                            {picked && isTarget && <Check size={17} className="shrink-0 text-[#5FA65B]" />}
                            {picked && isPicked && !isTarget && <X size={17} className="shrink-0 text-[#C9403B]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence>
                    {picked && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-6 rounded-2xl border border-line bg-raised p-5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className={`text-[12px] font-semibold uppercase tracking-wider ${picked === current.target.slug ? "text-[#5FA65B]" : "text-[#C9403B]"}`}>
                              {picked === current.target.slug ? "Correct" : `Not quite — it's the ${current.target.commonName}`}
                            </span>
                            <StatusBadge code={current.target.status} />
                          </div>
                          <p className="mt-2.5 text-[13.5px] leading-relaxed text-dim">
                            {current.target.facts?.[0] ?? current.target.description}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-3">
                            <button
                              onClick={nextRound}
                              className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-[13px] font-semibold text-accent-ink"
                            >
                              {round + 1 >= TOTAL_ROUNDS ? "See results" : "Next specimen"}
                              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                            </button>
                            <Link
                              href={`/species/${current.target.slug}`}
                              className="link-line flex items-center text-[13px] text-dim hover:text-ink"
                            >
                              Read the dossier
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </>
      )}

      {done && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-xl text-center"
        >
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-line-strong text-accent">
            <Award size={26} strokeWidth={1.5} />
          </span>
          <h1 className="font-display mt-6 text-4xl font-semibold tracking-tight md:text-5xl">{rank.title}</h1>
          <p className="font-display mt-4 text-6xl font-semibold tabular text-ink md:text-7xl">
            {score}
            <span className="text-2xl text-faint"> / {TOTAL_ROUNDS}</span>
          </p>
          <p className="mt-4 text-[14px] leading-relaxed text-dim">{rank.note}</p>
          <p className="mt-2 text-[12px] uppercase tracking-[0.2em] text-faint">
            Best streak · <span className="text-accent">{best}</span>
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              onClick={restart}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3 text-[13px] font-semibold text-accent-ink transition-transform hover:scale-[1.03]"
            >
              <RotateCcw size={14} /> Walk the trail again
            </button>
            <Link
              href="/explore"
              className="rounded-full border border-line px-7 py-3 text-[13px] text-dim transition-colors hover:border-line-strong hover:text-ink"
            >
              Study the archive
            </Link>
          </div>
        </motion.div>
      )}
    </main>
  );
}
