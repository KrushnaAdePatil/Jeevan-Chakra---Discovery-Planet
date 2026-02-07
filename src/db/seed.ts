/**
 * JeevSrushti database seeder.
 * Run with:  npx tsx src/db/seed.ts
 */
import "dotenv/config";
import { db } from "./index";
import { categories, species } from "./schema";
import { CATEGORIES } from "./data/categories";
import { MAMMALS_BIRDS } from "./data/mammals-birds";
import { REPTILES_FISH } from "./data/reptiles-fish";
import { OCEAN_MICRO } from "./data/ocean-micro";
import { PLANTS_FUNGI_EXTINCT } from "./data/plants-fungi-extinct";

const ALL_SPECIES = [
  ...MAMMALS_BIRDS,
  ...REPTILES_FISH,
  ...OCEAN_MICRO,
  ...PLANTS_FUNGI_EXTINCT,
];

async function seed() {
  console.log("⟡ Seeding JeevSrushti database…");

  await db.delete(species);
  await db.delete(categories);

  const catRows = CATEGORIES.map((c) => ({
    slug: c.slug,
    name: c.name,
    marathiName: c.marathiName ?? null,
    tagline: c.tagline,
    description: c.description,
    icon: c.icon,
    image: c.image,
    estSpecies: c.estSpecies,
    order: c.order,
  }));
  await db.insert(categories).values(catRows);
  console.log(`  ✓ ${catRows.length} kingdoms`);

  const spRows = ALL_SPECIES.map((s) => ({
    slug: s.slug,
    categorySlug: s.categorySlug,
    commonName: s.commonName,
    marathiName: s.marathiName ?? null,
    hindiName: s.hindiName ?? null,
    scientificName: s.scientificName,
    epithet: s.epithet ?? null,
    status: s.status,
    dietType: s.dietType ?? null,
    habitatType: s.habitatType ?? null,
    description: s.description,
    taxonomy: s.taxonomy,
    profile: s.profile,
    sections: s.sections,
    facts: s.facts,
    images: s.images,
    regions: s.regions,
    featured: s.featured ?? false,
  }));
  await db.insert(species).values(spRows);
  console.log(`  ✓ ${spRows.length} species dossiers`);
  console.log("✦ Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
