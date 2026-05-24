"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, RotateCcw, Sparkles, Trophy, X, XCircle } from "lucide-react";
import { ALL_SPECIES, type SpeciesRecord } from "@/data";
import SpeciesPhoto from "./species-photo";

interface DiscoveryQuizProps {
  onClose: () => void;
  onOpenSpecies: (sp: SpeciesRecord) => void;
}

interface QuizQuestion {
  target: SpeciesRecord;
  options: SpeciesRecord[];
  clue: string;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuizRound(count = 5): QuizQuestion[] {
  const pool = ALL_SPECIES.filter((s) => s.wikiTitle && s.facts.length > 0);
  const picked: SpeciesRecord[] = [];
  const usedSlugs = new Set<string>();

  while (picked.length < count && usedSlugs.size < pool.length) {
    const candidate = pool[Math.floor(Math.random() * pool.length)];
    if (!usedSlugs.has(candidate.slug)) {
      usedSlugs.add(candidate.slug);
      picked.push(candidate);
    }
  }

  // Guarantee balanced A/B/C/D answer slots with no consecutive repeats
  const baseSlots = shuffleArray([0, 1, 2, 3]);
  const extraSlot = baseSlots.filter((s) => s !== baseSlots[baseSlots.length - 1])[
    Math.floor(Math.random() * 3)
  ];
  const answerSlots = [...baseSlots, extraSlot];

  return picked.map((target, qIdx) => {
    const distractors: SpeciesRecord[] = [];
    const optSlugs = new Set([target.slug]);
    let tries = 0;
    while (distractors.length < 3 && tries < 80) {
      tries++;
      const d = pool[Math.floor(Math.random() * pool.length)];
      if (!optSlugs.has(d.slug)) {
        optSlugs.add(d.slug);
        distractors.push(d);
      }
    }
    const shuffledDistractors = shuffleArray(distractors);
    const targetSlot = answerSlots[qIdx % answerSlots.length];
    const options = [...shuffledDistractors];
    options.splice(targetSlot, 0, target);
    return {
      target,
      options,
      clue: target.facts[0] ?? target.summary,
    };
  });
}

interface QuizState {
  questions: QuizQuestion[];
  idx: number;
  selectedSlug: string | null;
  score: number;
  finished: boolean;
}

const QUIZ_STORAGE_KEY = "jeevan_chakra_quiz_state";
let savedQuizState: QuizState | null = null;

function loadQuizState(): QuizState {
  if (savedQuizState) return savedQuizState;
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(QUIZ_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as QuizState;
        if (Array.isArray(parsed?.questions) && parsed.questions.length > 0) {
          savedQuizState = parsed;
          return parsed;
        }
      }
    } catch {
      // ignore
    }
  }
  const fresh: QuizState = {
    questions: buildQuizRound(5),
    idx: 0,
    selectedSlug: null,
    score: 0,
    finished: false,
  };
  savedQuizState = fresh;
  return fresh;
}

export function clearSavedQuizState() {
  savedQuizState = null;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(QUIZ_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
}

export default function DiscoveryQuiz({
  onClose,
  onOpenSpecies,
}: DiscoveryQuizProps) {
  const [state, setState] = useState<QuizState>(() => loadQuizState());
  const { questions, idx, selectedSlug, score, finished } = state;

  useEffect(() => {
    savedQuizState = state;
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignore
      }
    }
  }, [state]);

  const current = questions[idx];

  const handleChoose = (opt: SpeciesRecord) => {
    if (selectedSlug) return;
    setState((prev) => ({
      ...prev,
      selectedSlug: opt.slug,
      score: opt.slug === prev.questions[prev.idx].target.slug ? prev.score + 1 : prev.score,
    }));
  };

  const handleNext = () => {
    setState((prev) =>
      prev.idx + 1 >= prev.questions.length
        ? { ...prev, finished: true }
        : { ...prev, idx: prev.idx + 1, selectedSlug: null }
    );
  };

  const handleRestart = () => {
    clearSavedQuizState();
    setState({
      questions: buildQuizRound(5),
      idx: 0,
      selectedSlug: null,
      score: 0,
      finished: false,
    });
  };

  const handleDismiss = () => {
    clearSavedQuizState();
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl"
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        className="relative flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#081016] text-white shadow-2xl max-h-[92dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-300" />
            <span className="font-display text-base font-bold">
              Discovery Planet Quiz
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-200">
              Score: {score}/{questions.length}
            </span>
            <button
              onClick={handleDismiss}
              aria-label="Close quiz"
              className="rounded-full border border-white/15 bg-white/8 p-1.5 text-white/75 hover:bg-white/20 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {finished ? (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-amber-300/40 bg-amber-400/15">
              <Trophy className="h-8 w-8 text-amber-300" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold">
              You scored {score} out of {questions.length}!
            </h2>
            <p className="mt-2 max-w-md text-xs text-white/65">
              {score >= 4
                ? "Master Naturalist! You know Earth's living kingdoms inside and out."
                : "Great exploration! Keep diving into new sections to discover more wonders."}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={handleRestart}
                className="flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Play Again
              </button>
              <button
                onClick={handleDismiss}
                className="rounded-full border border-white/20 bg-white/8 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
              >
                Back to Kingdoms
              </button>
            </div>
          </div>
        ) : current ? (
          <div className="flex flex-col gap-4 p-5">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-white/55">
              <span>
                Question {idx + 1} of {questions.length}
              </span>
              <span>{current.target.habitat.split(",")[0]}</span>
            </div>

            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
              <SpeciesPhoto
                name=""
                wikiTitle={current.target.wikiTitle}
                initialImage={current.target.image}
                className="h-full w-full"
                imgClassName="object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3.5">
                <p className="text-xs font-medium text-amber-200">
                  Clue: {current.clue}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {current.options.map((opt, optIdx) => {
                const letter = ["A", "B", "C", "D"][optIdx] ?? "";
                const isChosen = selectedSlug === opt.slug;
                const isCorrect = opt.slug === current.target.slug;
                const reveal = Boolean(selectedSlug);
                let style =
                  "border-white/15 bg-white/5 text-white hover:border-amber-300/60 hover:bg-white/10";
                if (reveal && isCorrect) {
                  style =
                    "border-emerald-400 bg-emerald-500/25 text-emerald-100";
                } else if (reveal && isChosen && !isCorrect) {
                  style = "border-rose-400 bg-rose-500/25 text-rose-100";
                }

                return (
                  <button
                    key={opt.slug}
                    onClick={() => handleChoose(opt)}
                    disabled={reveal}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition cursor-pointer ${style}`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/35 text-[10px] font-bold text-amber-300">
                        {letter}
                      </span>
                      <span className="truncate">{opt.name}</span>
                    </span>
                    {reveal && isCorrect && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                    )}
                    {reveal && isChosen && !isCorrect && (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-300" />
                    )}
                  </button>
                );
              })}
            </div>

            {selectedSlug && (
              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  onClick={() => {
                    onOpenSpecies(current.target);
                  }}
                  className="text-xs font-semibold text-sky-300 underline-offset-4 hover:underline cursor-pointer"
                >
                  Open {current.target.name} Dossier →
                </button>
                <button
                  onClick={handleNext}
                  className="rounded-full bg-amber-400 px-5 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300 cursor-pointer"
                >
                  {idx + 1 >= questions.length ? "Finish Quiz" : "Next Question →"}
                </button>
              </div>
            )}
          </div>
        ) : null}
      </motion.div>
    </motion.div>
  );
}
