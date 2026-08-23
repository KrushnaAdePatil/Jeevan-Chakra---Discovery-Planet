export type StatusCode =
  | "LC"
  | "NT"
  | "VU"
  | "EN"
  | "CR"
  | "EW"
  | "EX"
  | "NE";

export interface Taxonomy {
  kingdom?: string;
  phylum?: string;
  class?: string;
  order?: string;
  family?: string;
  genus?: string;
  species?: string;
}

export interface ProfileItem {
  label: string;
  value: string;
}

export interface Section {
  title: string;
  body: string;
}

export interface SpeciesImage {
  url: string;
  alt: string;
  credit?: string;
}

export interface Species {
  id: number;
  slug: string;
  categorySlug: string;
  commonName: string;
  marathiName: string | null;
  hindiName: string | null;
  scientificName: string;
  epithet: string | null;
  status: StatusCode;
  dietType: string | null;
  habitatType: string | null;
  description: string | null;
  taxonomy: Taxonomy | null;
  profile: ProfileItem[] | null;
  sections: Section[] | null;
  facts: string[] | null;
  images: SpeciesImage[] | null;
  regions: string[] | null;
  featured: boolean;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  marathiName: string | null;
  tagline: string | null;
  description: string | null;
  icon: string;
  image: string | null;
  estSpecies: string | null;
  order: number;
}

export const STATUS_META: Record<
  StatusCode,
  { label: string; blurb: string; hue: string; rank: number }
> = {
  LC: { label: "Least Concern", blurb: "Population stable in the wild", hue: "#5FA65B", rank: 1 },
  NT: { label: "Near Threatened", blurb: "Close to qualifying as threatened", hue: "#9DBB4E", rank: 2 },
  VU: { label: "Vulnerable", blurb: "High risk of endangerment in the wild", hue: "#D9A441", rank: 5 },
  EN: { label: "Endangered", blurb: "Very high risk of extinction in the wild", hue: "#E07B39", rank: 6 },
  CR: { label: "Critically Endangered", blurb: "Extremely high risk of extinction", hue: "#C9403B", rank: 7 },
  EW: { label: "Extinct in the Wild", blurb: "Survives only in captivity", hue: "#7C3B50", rank: 8 },
  EX: { label: "Extinct", blurb: "No living individuals remain", hue: "#6E7681", rank: 9 },
  NE: { label: "Not Evaluated", blurb: "Not yet assessed by the IUCN Red List", hue: "#8A96A3", rank: 0 },
};

export const DIETS = [
  "herbivore",
  "carnivore",
  "omnivore",
  "insectivore",
  "piscivore",
  "nectarivore",
  "filter-feeder",
  "detritivore",
  "photosynthetic",
] as const;

export function statusHue(code: string | null | undefined): string {
  const m = STATUS_META[(code as StatusCode) ?? "NE"];
  return m ? m.hue : "#8A96A3";
}

export function statusLabel(code: string | null | undefined): string {
  const m = STATUS_META[(code as StatusCode) ?? "NE"];
  return m ? m.label : "Not Evaluated";
}
