import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  boolean,
  jsonb,
  timestamp,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 60 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  marathiName: varchar("marathi_name", { length: 120 }),
  tagline: text("tagline"),
  description: text("description"),
  icon: varchar("icon", { length: 60 }).notNull().default("leaf"),
  image: text("image"),
  estSpecies: varchar("est_species", { length: 80 }),
  order: integer("order").notNull().default(0),
});

export const species = pgTable("species", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 90 }).notNull().unique(),
  categorySlug: varchar("category_slug", { length: 60 }).notNull(),
  commonName: varchar("common_name", { length: 180 }).notNull(),
  marathiName: varchar("marathi_name", { length: 180 }),
  hindiName: varchar("hindi_name", { length: 180 }),
  scientificName: varchar("scientific_name", { length: 220 }).notNull(),
  epithet: varchar("epithet", { length: 220 }),
  status: varchar("status", { length: 4 }).notNull().default("NE"),
  dietType: varchar("diet_type", { length: 24 }),
  habitatType: varchar("habitat_type", { length: 80 }),
  description: text("description"),
  taxonomy: jsonb("taxonomy"),
  profile: jsonb("profile"),
  sections: jsonb("sections"),
  facts: jsonb("facts"),
  images: jsonb("images"),
  regions: jsonb("regions"),
  featured: boolean("featured").notNull().default(false),
  views: integer("views").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export type CategoryRow = typeof categories.$inferSelect;
export type SpeciesRow = typeof species.$inferSelect;
