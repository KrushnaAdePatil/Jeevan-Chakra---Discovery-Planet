import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { and, eq, ne } from "drizzle-orm";
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  MapPin,
  NotebookPen,
} from "lucide-react";
import { db } from "@/db";
import { categories, species as speciesTable } from "@/db/schema";
import StatusBadge from "@/components/status-badge";
import SpeciesCard from "@/components/species-card";
import Gallery from "@/components/gallery";
import Reveal from "@/components/reveal";
import { statusLabel, type Species, type Taxonomy } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getData(slug: string) {
  const rows = await db.select().from(speciesTable).where(eq(speciesTable.slug, slug)).limit(1);
  const s = rows[0] as unknown as Species | undefined;
  if (!s) return null;
  const [catRows, relatedRows] = await Promise.all([
    db.select().from(categories).where(eq(categories.slug, s.categorySlug)).limit(1),
    db
      .select()
      .from(speciesTable)
      .where(and(eq(speciesTable.categorySlug, s.categorySlug), ne(speciesTable.slug, slug)))
      .limit(4),
  ]);
  return {
    species: s,
    category: catRows[0] ?? null,
    related: relatedRows as unknown as Species[],
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const data = await getData(slug);
    if (!data) return { title: "Species not found" };
    return {
      title: `${data.species.commonName} (${data.species.scientificName})`,
      description: data.species.description ?? undefined,
    };
  } catch {
    return { title: "Species" };
  }
}

const RANKS: (keyof Taxonomy)[] = ["kingdom", "phylum", "class", "order", "family", "genus", "species"];

export default async function SpeciesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data;
  try {
    data = await getData(slug);
  } catch (err) {
    console.error("species page db error", err);
    notFound();
  }
  if (!data) notFound();

  const { species: sp, category, related } = data;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `${sp.commonName} — ${sp.scientificName}`,
    about: {
      "@type": "Thing",
      name: sp.scientificName,
      alternateName: sp.commonName,
    },
    image: sp.images?.[0]?.url,
    description: sp.description,
  };

  return (
    <main className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* breadcrumb */}
      <div className="border-b border-line bg-raised">
        <div className="page-shell flex items-center gap-2 py-3.5 text-[12px] text-faint">
          <Link href="/explore" className="transition-colors hover:text-ink">Archive</Link>
          <ChevronRight size={12} />
          {category && (
            <>
              <Link href={`/category/${category.slug}`} className="transition-colors hover:text-ink">{category.name}</Link>
              <ChevronRight size={12} />
            </>
          )}
          <span className="truncate text-dim">{sp.commonName}</span>
        </div>
      </div>

      {/* hero plate */}
      <section className="page-shell grid gap-10 py-10 md:py-14 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <Reveal>
          <div>
            <Link
              href={category ? `/category/${category.slug}` : "/explore"}
              className="mb-7 inline-flex items-center gap-1.5 text-[12px] text-faint transition-colors hover:text-ink"
            >
              <ArrowLeft size={13} /> Back to {category?.name ?? "archive"}
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge code={sp.status} size="md" glow />
              {sp.dietType && (
                <span className="rounded-full border border-line px-3.5 py-1.5 text-[11px] uppercase tracking-wide text-dim">
                  {sp.dietType.replace("-", " ")}
                </span>
              )}
              {sp.habitatType && (
                <span className="rounded-full border border-line px-3.5 py-1.5 text-[11px] uppercase tracking-wide text-dim">
                  {sp.habitatType}
                </span>
              )}
            </div>
            <h1 className="font-display text-balance mt-5 text-5xl font-semibold leading-[1.02] tracking-tight md:text-[4.2rem]">
              {sp.commonName}
            </h1>
            <p className="latin mt-4 text-xl text-dim md:text-2xl">{sp.scientificName}</p>
            {(sp.marathiName || sp.hindiName) && (
              <p className="mt-3 text-[14px] text-faint">
                {sp.marathiName && <span>मराठी · {sp.marathiName}</span>}
                {sp.marathiName && sp.hindiName && <span className="mx-2.5 text-line-strong">|</span>}
                {sp.hindiName && <span>हिंदी · {sp.hindiName}</span>}
              </p>
            )}
            {sp.epithet && (
              <p className="font-display mt-6 border-l-2 border-accent pl-5 text-[17px] font-medium italic leading-snug text-ink">
                {sp.epithet}
              </p>
            )}
            <p className="mt-6 max-w-xl text-[15px] leading-[1.8] text-dim">{sp.description}</p>

            {sp.regions && sp.regions.length > 0 && (
              <div className="mt-7 flex flex-wrap items-center gap-2">
                <MapPin size={14} className="text-faint" />
                {sp.regions.map((r) => (
                  <span key={r} className="rounded-full border border-line bg-card px-3.5 py-1.5 text-[12px] text-dim">
                    {r}
                  </span>
                ))}
              </div>
            )}
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <Gallery images={sp.images ?? []} />
        </Reveal>
      </section>

      {/* specimen record */}
      <section className="page-shell pb-16">
        <Reveal>
          <div className="overflow-hidden rounded-3xl border border-line bg-card">
            <div className="flex items-center gap-2 border-b border-line px-7 py-4 text-[11px] uppercase tracking-[0.3em] text-faint">
              <BookOpen size={13} /> Specimen record
              <span className="ml-auto font-display normal-case tracking-normal text-dim">
                N° {String(sp.id).padStart(4, "0")}
              </span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3">
              {(sp.profile ?? []).map((p, i) => (
                <div
                  key={p.label}
                  className={`border-line px-7 py-5 ${i % 3 !== 2 ? "lg:border-r" : ""} ${i < 3 ? "border-b lg:border-b" : ""} ${i % 2 === 0 ? "sm:border-r" : ""} max-sm:border-b`}
                >
                  <p className="text-[10px] uppercase tracking-[0.2em] text-faint">{p.label}</p>
                  <p className="mt-1.5 text-[14.5px] font-medium leading-snug text-ink">{p.value}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* longform sections */}
      <section className="page-shell max-w-5xl pb-16">
        {(sp.sections ?? []).map((sec, i) => (
          <Reveal key={sec.title} delay={0.04}>
            <div className="grid gap-4 border-t border-line py-9 md:grid-cols-[140px_1fr] md:gap-10">
              <div className="flex items-start gap-3">
                <span className="font-display text-[13px] tabular text-faint">{String(i + 1).padStart(2, "0")}</span>
                <span className="mt-2 h-px flex-1 bg-line-strong max-md:hidden" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-ink md:text-[1.7rem]">
                  {sec.title}
                </h2>
                <p className="mt-3.5 max-w-2xl text-[14.5px] leading-[1.85] text-dim">{sec.body}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </section>

      {/* taxonomy + facts */}
      <section className="border-t border-line bg-raised">
        <div className="page-shell grid gap-12 py-16 md:py-20 lg:grid-cols-[1fr_1.3fr]">
          <Reveal>
            <div className="rounded-3xl border border-line bg-card p-8">
              <p className="text-[11px] uppercase tracking-[0.3em] text-faint">Classification</p>
              <div className="mt-6 space-y-4">
                {RANKS.map((rank) => {
                  const val = sp.taxonomy?.[rank];
                  if (!val) return null;
                  return (
                    <div key={rank} className="flex items-baseline gap-3">
                      <span className="w-20 shrink-0 text-[11px] uppercase tracking-[0.18em] text-faint">{rank}</span>
                      <span className="mx-1 flex-1 border-b border-dotted border-line-strong" />
                      <span className={`text-[14px] ${rank === "kingdom" || rank === "phylum" ? "text-ink" : "latin text-dim"}`}>
                        {val}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-8 border-t border-line pt-5 text-[12px] leading-relaxed text-faint">
                IUCN Red List category: {sp.status} — {statusLabel(sp.status)}. Taxonomy follows the Catalogue of Life convention.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div>
              <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-accent">
                <NotebookPen size={13} /> Field notes
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
                Remarkable truths
              </h2>
              <ol className="mt-8 space-y-5">
                {(sp.facts ?? []).map((f, i) => (
                  <li key={i} className="group flex gap-5">
                    <span className="font-display mt-0.5 shrink-0 text-[13px] tabular text-accent/80">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="text-[14px] leading-relaxed text-dim transition-colors group-hover:text-ink">{f}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>

      {/* related */}
      {related.length > 0 && (
        <section className="page-shell py-16 md:py-20">
          <Reveal>
            <div className="mb-8 flex items-end justify-between">
              <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
                Shelved nearby
              </h2>
              {category && (
                <Link href={`/category/${category.slug}`} className="link-line text-[13px] text-dim hover:text-ink">
                  All {category.name}
                </Link>
              )}
            </div>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r, i) => (
              <SpeciesCard key={r.slug} species={r} index={i} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
