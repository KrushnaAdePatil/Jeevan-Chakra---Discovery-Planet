"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Lightbulb } from "lucide-react";

const FACTS = [
  "There are more trees on Earth — about 3 trillion — than stars in the Milky Way.",
  "Sharks are older than trees: they've been swimming for 450 million years.",
  "Octopuses have three hearts, blue copper-based blood, and can taste with their arms.",
  "Honey found in 3,000-year-old Egyptian tombs was still perfectly edible.",
  "The immortal jellyfish, Turritopsis dohrnii, can revert to its juvenile state — repeatedly.",
  "Sloths can hold their breath for up to 40 minutes by slowing their heart — outlasting dolphins.",
  "Mantis shrimp strike with the acceleration of a .22 calibre bullet, boiling water around their clubs.",
  "A single honey bee makes about 1/12th of a teaspoon of honey in her entire lifetime.",
  "The blue whale's heart is the size of a small car and beats just a few times per minute on dives.",
  "A fungus network in Oregon spans nearly 10 km² — one of the largest single organisms alive.",
  "Tardigrades have survived open space, frozen decades, and radiation that would kill anything else.",
  "Your body carries roughly as many bacterial cells as human cells — you are half microbe.",
];

export default function DidYouKnow() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % FACTS.length), 7000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-card p-8 md:p-10">
      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.32em] text-accent">
        <Lightbulb size={13} /> Did you know
      </div>
      <div className="mt-5 min-h-24">
        <AnimatePresence mode="wait">
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="font-display max-w-3xl text-xl font-medium leading-snug text-ink md:text-2xl"
          >
            {FACTS[i]}
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="mt-4 flex gap-1.5">
        {FACTS.map((_, idx) => (
          <span
            key={idx}
            className={`h-1 rounded-full transition-all duration-500 ${idx === i ? "w-6 bg-accent" : "w-2 bg-line-strong"}`}
          />
        ))}
      </div>
    </div>
  );
}
