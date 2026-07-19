import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { asc, eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db } from "@/db";
import { categories, species as speciesTable } from "@/db/schema";
import SpeciesCard from "@/components/species-card";
import CategoryIcon from "@/components/category-icon";
import type { Species } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const rows = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
    const c = rows[0];
    if (!c) return { title: "Kingdom not found" };
    return { title: c.name, description: c.description ?? undefined };
  } catch {
    return { title: "Kingdom" };
  }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let category = null;
  let list: Species[] = [];
  try {
    const catRows = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
    category = catRows[0] ?? null;
    if (category) {
      const rows = await db
        .select()
        .from(speciesTable)
        .where(eq(speciesTable.categorySlug, slug))
        .orderBy(asc(speciesTable.commonName));
      list = rows as unknown as Species[];
    }
  } catch (err) {
    console.error("category page db error", err);
  }

  if (!category) notFound();

  return (
    <main className="min-h-screen">
      {/* header */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={category.image ?? ""} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-black/65" />
          <div className="vignette-bottom absolute inset-0" />
        </div>
        <div className="page-shell relative z-10 flex min-h-[46vh] flex-col justify-end pb-10 pt-28 text-white">
          <Link href="/explore" className="mb-6 inline-flex w-fit items-center gap-1.5 text-[12px] text-white/70 transition-colors hover:text-white">
            <ArrowLeft size={13} /> Back to archive
          </Link>
          <p className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.32em] text-white/70">
            <CategoryIcon name={category.icon} size={15} />
            Kingdom {String(category.order).padStart(2, "0")} · {category.estSpecies}
          </p>
          <h1 className="font-display mt-3 text-5xl font-semibold tracking-tight md:text-7xl">
            {category.name}
            {category.marathiName && (
              <span className="ml-4 align-middle text-2xl font-normal text-white/70 md:text-3xl">{category.marathiName}</span>
            )}
          </h1>
          <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-white/75">{category.description}</p>
          <p className="mt-5 text-[11px] uppercase tracking-[0.24em] text-accent">
            {list.length} dossier{list.length === 1 ? "" : "s"} documented
          </p>
        </div>
      </section>

      {/* species grid */}
      <section className="page-shell py-14 md:py-16">
        {list.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-line-strong py-24 text-center">
            <p className="font-display text-2xl text-ink">Field notes in preparation</p>
            <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-dim">
              Our naturalists are still writing this kingdom&apos;s dossiers. Explore
              the mammals, birds and butterflies already documented.
            </p>
            <Link href="/explore" className="mt-6 rounded-full border border-line-strong px-6 py-2.5 text-[13px] transition-colors hover:border-accent hover:text-accent">
              Browse the archive
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((s, i) => (
              <SpeciesCard key={s.slug} species={s} index={i % 8} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
