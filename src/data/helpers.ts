import { STATUS_META, type ConservationStatus, type DietType, type SpeciesRecord } from "./types";

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export interface CompactSpecies {
  name: string;
  sci: string;
  wiki: string;
  diet: DietType;
  eats: string;
  habitat: string;
  lifespan: string;
  size: string;
  status: ConservationStatus;
  sub?: string;
  order?: string;
  family?: string;
  summary: string;
  lifecycle: string[];
  facts: string[];
  image?: string;
  regions?: string[];
}

export function buildSpecies(
  categorySlug: string,
  kingdom: string,
  classOrGroup: string,
  items: CompactSpecies[]
): SpeciesRecord[] {
  return items.map((s) => ({
    slug: `${categorySlug}-${slugify(s.name)}`,
    name: s.name,
    scientificName: s.sci,
    categorySlug,
    subGroup: s.sub,
    diet: s.diet,
    whatItEats: s.eats,
    habitat: s.habitat,
    lifespan: s.lifespan,
    size: s.size,
    status: s.status,
    statusLabel: STATUS_META[s.status].label,
    summary: s.summary,
    lifecycle: s.lifecycle,
    facts: s.facts,
    taxonomy: {
      kingdom,
      classOrGroup,
      order: s.order,
      family: s.family,
    },
    wikiTitle: s.wiki,
    image: s.image,
    regions: s.regions,
  }));
}
