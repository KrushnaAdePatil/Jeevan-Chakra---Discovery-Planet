import type {
  ProfileItem,
  Section,
  SpeciesImage,
  StatusCode,
  Taxonomy,
} from "./types";

export interface SeedSpecies {
  slug: string;
  categorySlug: string;
  commonName: string;
  marathiName?: string;
  hindiName?: string;
  scientificName: string;
  epithet?: string;
  status: StatusCode;
  dietType?: string;
  habitatType?: string;
  description: string;
  taxonomy: Taxonomy;
  profile: ProfileItem[];
  sections: Section[];
  facts: string[];
  images: SpeciesImage[];
  regions: string[];
  featured?: boolean;
}

export interface SeedCategory {
  slug: string;
  name: string;
  marathiName?: string;
  tagline: string;
  description: string;
  icon: string;
  image: string;
  estSpecies: string;
  order: number;
}

export function img(url: string, alt: string, credit?: string): SpeciesImage {
  return { url, alt, credit };
}
