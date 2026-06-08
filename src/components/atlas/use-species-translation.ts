"use client";

import { useEffect, useState } from "react";
import type { SpeciesRecord } from "@/data";

export interface LanguageOption {
  code: string;
  label: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "mr", label: "मराठी (Marathi)" },
  { code: "bn", label: "বাংলা (Bengali)" },
  { code: "ta", label: "தமிழ் (Tamil)" },
  { code: "te", label: "తెలుగు (Telugu)" },
  { code: "gu", label: "ગુજરાતી (Gujarati)" },
  { code: "es", label: "Español (Spanish)" },
  { code: "fr", label: "Français (French)" },
  { code: "de", label: "Deutsch (German)" },
  { code: "pt", label: "Português (Portuguese)" },
  { code: "it", label: "Italiano (Italian)" },
  { code: "ru", label: "Русский (Russian)" },
  { code: "ja", label: "日本語 (Japanese)" },
  { code: "ko", label: "한국어 (Korean)" },
  { code: "zh-CN", label: "中文 (Chinese)" },
  { code: "ar", label: "العربية (Arabic)" },
];

export interface TranslatedSpeciesContent {
  name: string;
  diet: string;
  lifespan: string;
  size: string;
  summary: string;
  whatItEats: string;
  habitat: string;
  statusLabel: string;
  lifecycle: string[];
  facts: string[];
  labels: {
    dietType: string;
    lifespan: string;
    sizeMass: string;
    whatItEats: string;
    naturalHabitat: string;
    taxonomy: string;
    lifecycleStages: string;
    extraordinaryFacts: string;
  };
}

const DEFAULT_LABELS = {
  dietType: "Diet Type",
  lifespan: "Lifespan",
  sizeMass: "Size / Mass",
  whatItEats: "What It Eats",
  naturalHabitat: "Natural Habitat",
  taxonomy: "Taxonomy",
  lifecycleStages: "Lifecycle Stages",
  extraordinaryFacts: "Extraordinary Facts",
};

const speciesTranslationCache = new Map<string, TranslatedSpeciesContent>();

function getDefaultContent(species: SpeciesRecord): TranslatedSpeciesContent {
  return {
    name: species.name,
    diet: species.diet,
    lifespan: species.lifespan,
    size: species.size,
    summary: species.summary,
    whatItEats: species.whatItEats,
    habitat: species.habitat,
    statusLabel: species.statusLabel,
    lifecycle: species.lifecycle,
    facts: species.facts,
    labels: DEFAULT_LABELS,
  };
}

export function useSpeciesTranslation(species: SpeciesRecord, lang: string) {
  const cacheKey = `${species.slug}:${lang}`;
  const [content, setContent] = useState<TranslatedSpeciesContent>(() =>
    lang === "en"
      ? getDefaultContent(species)
      : speciesTranslationCache.get(cacheKey) ?? getDefaultContent(species)
  );
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    if (lang === "en") {
      setContent(getDefaultContent(species));
      setTranslating(false);
      return;
    }

    const cached = speciesTranslationCache.get(cacheKey);
    if (cached) {
      setContent(cached);
      setTranslating(false);
      return;
    }

    let active = true;
    setTranslating(true);

    const baseStrings = [
      species.name,
      species.diet,
      species.lifespan,
      species.size,
      species.summary,
      species.whatItEats,
      species.habitat,
      species.statusLabel,
      DEFAULT_LABELS.dietType,
      DEFAULT_LABELS.lifespan,
      DEFAULT_LABELS.sizeMass,
      DEFAULT_LABELS.whatItEats,
      DEFAULT_LABELS.naturalHabitat,
      DEFAULT_LABELS.taxonomy,
      DEFAULT_LABELS.lifecycleStages,
      DEFAULT_LABELS.extraordinaryFacts,
    ];
    const allTexts = [...baseStrings, ...species.lifecycle, ...species.facts];

    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetLang: lang, texts: allTexts }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        const tr: string[] | undefined = data?.translations;
        if (!Array.isArray(tr) || tr.length !== allTexts.length) {
          setTranslating(false);
          return;
        }
        const lcStart = baseStrings.length;
        const factsStart = lcStart + species.lifecycle.length;
        const translated: TranslatedSpeciesContent = {
          name: tr[0] || species.name,
          diet: tr[1] || species.diet,
          lifespan: tr[2] || species.lifespan,
          size: tr[3] || species.size,
          summary: tr[4] || species.summary,
          whatItEats: tr[5] || species.whatItEats,
          habitat: tr[6] || species.habitat,
          statusLabel: tr[7] || species.statusLabel,
          labels: {
            dietType: tr[8] || DEFAULT_LABELS.dietType,
            lifespan: tr[9] || DEFAULT_LABELS.lifespan,
            sizeMass: tr[10] || DEFAULT_LABELS.sizeMass,
            whatItEats: tr[11] || DEFAULT_LABELS.whatItEats,
            naturalHabitat: tr[12] || DEFAULT_LABELS.naturalHabitat,
            taxonomy: tr[13] || DEFAULT_LABELS.taxonomy,
            lifecycleStages: tr[14] || DEFAULT_LABELS.lifecycleStages,
            extraordinaryFacts: tr[15] || DEFAULT_LABELS.extraordinaryFacts,
          },
          lifecycle: tr.slice(lcStart, factsStart),
          facts: tr.slice(factsStart),
        };
        speciesTranslationCache.set(cacheKey, translated);
        setContent(translated);
        setTranslating(false);
      })
      .catch(() => {
        if (active) setTranslating(false);
      });

    return () => {
      active = false;
    };
  }, [cacheKey, lang, species]);

  return { content, translating };
}
