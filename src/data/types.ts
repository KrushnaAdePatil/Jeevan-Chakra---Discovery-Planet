export type DietType =
  | "Herbivore"
  | "Carnivore"
  | "Omnivore"
  | "Insectivore"
  | "Filter Feeder"
  | "Photosynthetic"
  | "Decomposer"
  | "Parasitic"
  | "Mixed";

export type ConservationStatus =
  | "LC"
  | "NT"
  | "VU"
  | "EN"
  | "CR"
  | "EX"
  | "DD"
  | "NE";

export interface CategoryMeta {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  group: "Vertebrates" | "Invertebrates" | "Flora & Micro" | "Extinct Worlds";
  accent: string;
  gradient: string;
  estSpecies: string;
  icon: string;
  coverImage: string;
  wikiCover?: string;
}

export interface SpeciesRecord {
  slug: string;
  name: string;
  scientificName: string;
  categorySlug: string;
  subGroup?: string;
  diet: DietType;
  whatItEats: string;
  habitat: string;
  lifespan: string;
  size: string;
  status: ConservationStatus;
  statusLabel: string;
  summary: string;
  lifecycle: string[];
  facts: string[];
  taxonomy: {
    kingdom: string;
    classOrGroup: string;
    order?: string;
    family?: string;
  };
  wikiTitle: string;
  image?: string;
  gallery?: string[];
  regions?: string[];
}

export const STATUS_META: Record<
  ConservationStatus,
  { label: string; color: string; bg: string }
> = {
  LC: { label: "Least Concern", color: "#6ee7b7", bg: "rgba(16,185,129,0.16)" },
  NT: { label: "Near Threatened", color: "#bef264", bg: "rgba(132,204,22,0.16)" },
  VU: { label: "Vulnerable", color: "#fcd34d", bg: "rgba(245,158,11,0.16)" },
  EN: { label: "Endangered", color: "#fb923c", bg: "rgba(249,115,22,0.16)" },
  CR: { label: "Critically Endangered", color: "#f87171", bg: "rgba(239,68,68,0.16)" },
  EX: { label: "Extinct", color: "#94a3b8", bg: "rgba(100,116,139,0.22)" },
  DD: { label: "Data Deficient", color: "#93c5fd", bg: "rgba(59,130,246,0.16)" },
  NE: { label: "Not Evaluated", color: "#cbd5e1", bg: "rgba(148,163,184,0.16)" },
};
