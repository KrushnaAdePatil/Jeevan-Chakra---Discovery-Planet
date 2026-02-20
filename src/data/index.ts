export * from "./types";
export { CATEGORIES, CATEGORY_MAP, CATEGORY_GROUPS } from "./categories";

import { MAMMALS } from "./vertebrates-mammals";
import { BIRDS } from "./vertebrates-birds";
import { REPTILES, AMPHIBIANS, FISHES } from "./vertebrates-herps-fish";
import { INSECTS, BUTTERFLIES, ARACHNIDS, MARINE_LIFE, WORMS } from "./invertebrates";
import { PLANTS, FLOWERS, FUNGI, MICROORGANISMS, DINOSAURS, EXTINCT } from "./flora-micro-extinct";
import { EXTRA_SPECIES } from "./expanded-species";
import { WORLD_EXTRA_SECTIONS } from "./world-sections";
import { MEGA_WORLD_EXPANSION } from "./mega-world-expansion";
import { MORE_WORLD_BIRDS } from "./more-birds";
import { NATIONAL_BIRDS } from "./national-birds";
import { MORE_WORLD_REPTILES } from "./more-reptiles";
import { MORE_WORLD_AMPHIBIANS } from "./more-amphibians";
import { MORE_WORLD_FISHES } from "./more-fishes";
import { MORE_WORLD_INSECTS } from "./more-insects";
import { MORE_WORLD_LEPIDOPTERA } from "./more-butterflies";
import { MORE_WORLD_ARACHNIDS } from "./more-arachnids";
import { MORE_WORLD_MARINE } from "./more-marine";
import { MORE_WORLD_WORMS } from "./more-worms";
import { MORE_WORLD_PLANTS } from "./more-plants";
import { MORE_WORLD_FLOWERS } from "./more-flowers";
import { MORE_WORLD_FUNGI } from "./more-fungi";
import { MORE_WORLD_MICRO } from "./more-micro";
import { MORE_WORLD_DINOSAURS } from "./more-dinosaurs";
import { MORE_WORLD_EXTINCT } from "./more-extinct";
import { MORE_WORLD_TREES } from "./more-trees";
import { MORE_WORLD_FRUITS_VEG } from "./more-fruits-veg";
import { MORE_WORLD_HERBS_SPICES } from "./more-herbs-spices";
import { MORE_WORLD_CACTI } from "./more-cacti-succulents";
import { MORE_WORLD_ALGAE } from "./more-algae-kelp";
import { MORE_WORLD_ARCHAEA } from "./more-archaea";
import { MORE_WORLD_VIRUSES } from "./more-viruses";
import { MORE_WORLD_PREHISTORIC } from "./more-prehistoric";
import { MORE_WORLD_MAMMALS } from "./more-mammals";
import { MORE_NEW_KINGDOMS } from "./more-new-kingdoms";
import { MORE_NEW_KINGDOMS_2 } from "./more-new-kingdoms-2";
import { MORE_NEW_KINGDOMS_3 } from "./more-new-kingdoms-3";
import type { SpeciesRecord } from "./types";

// Deduplicate cleanly by slug while merging the base & expanded collections
const bySlug = new Map<string, SpeciesRecord>();
for (const s of [
  ...MAMMALS,
  ...MORE_WORLD_MAMMALS,
  ...BIRDS,
  ...MORE_WORLD_BIRDS,
  ...NATIONAL_BIRDS,
  ...REPTILES,
  ...MORE_WORLD_REPTILES,
  ...AMPHIBIANS,
  ...MORE_WORLD_AMPHIBIANS,
  ...FISHES,
  ...MORE_WORLD_FISHES,
  ...INSECTS,
  ...MORE_WORLD_INSECTS,
  ...BUTTERFLIES,
  ...MORE_WORLD_LEPIDOPTERA,
  ...ARACHNIDS,
  ...MORE_WORLD_ARACHNIDS,
  ...MARINE_LIFE,
  ...MORE_WORLD_MARINE,
  ...WORMS,
  ...MORE_WORLD_WORMS,
  ...PLANTS,
  ...MORE_WORLD_PLANTS,
  ...FLOWERS,
  ...MORE_WORLD_FLOWERS,
  ...FUNGI,
  ...MORE_WORLD_FUNGI,
  ...MICROORGANISMS,
  ...MORE_WORLD_MICRO,
  ...DINOSAURS,
  ...MORE_WORLD_DINOSAURS,
  ...EXTINCT,
  ...MORE_WORLD_EXTINCT,
  ...MORE_WORLD_TREES,
  ...MORE_WORLD_FRUITS_VEG,
  ...MORE_WORLD_HERBS_SPICES,
  ...MORE_WORLD_CACTI,
  ...MORE_WORLD_ALGAE,
  ...MORE_WORLD_ARCHAEA,
  ...MORE_WORLD_VIRUSES,
  ...MORE_WORLD_PREHISTORIC,
  ...MORE_NEW_KINGDOMS,
  ...MORE_NEW_KINGDOMS_2,
  ...MORE_NEW_KINGDOMS_3,
  ...EXTRA_SPECIES,
  ...WORLD_EXTRA_SECTIONS,
  ...MEGA_WORLD_EXPANSION,
]) {
  if (!bySlug.has(s.slug)) {
    const facts = [...s.facts];
    if (facts.length < 2) {
      facts.push(
        `Scientifically classified as ${s.scientificName} (${s.taxonomy.kingdom} · ${s.taxonomy.classOrGroup}), thriving naturally in ${s.habitat.replace(/\.$/, "")}.`
      );
    }
    if (facts.length < 3) {
      facts.push(
        `Biological profile: ${s.diet} · Lifespan ${s.lifespan} · Size ${s.size} · Status: ${s.statusLabel}.`
      );
    }
    bySlug.set(s.slug, facts.length === s.facts.length ? s : { ...s, facts });
  }
}

export const ALL_SPECIES: SpeciesRecord[] = Array.from(bySlug.values());

export const SPECIES_BY_CATEGORY = new Map<string, SpeciesRecord[]>();
for (const s of ALL_SPECIES) {
  const list = SPECIES_BY_CATEGORY.get(s.categorySlug) ?? [];
  list.push(s);
  SPECIES_BY_CATEGORY.set(s.categorySlug, list);
}

export const SPECIES_BY_SLUG = bySlug;

export function getCategorySpecies(categorySlug: string): SpeciesRecord[] {
  return SPECIES_BY_CATEGORY.get(categorySlug) ?? [];
}

export function getCategorySubGroups(categorySlug: string): string[] {
  const set = new Set<string>();
  for (const s of getCategorySpecies(categorySlug)) {
    if (s.subGroup) set.add(s.subGroup);
  }
  return Array.from(set);
}
