import { NextResponse, type NextRequest } from "next/server";
import { and, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, species } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ slug: string }> },
) {
  const { slug } = await ctx.params;
  try {
    const rows = await db.select().from(species).where(eq(species.slug, slug)).limit(1);
    const s = rows[0];
    if (!s) return NextResponse.json({ error: "not found" }, { status: 404 });

    // fire-and-forget view count
    db.update(species)
      .set({ views: sql`${species.views} + 1` })
      .where(eq(species.id, s.id))
      .catch(() => {});

    const [catRows, related] = await Promise.all([
      db.select().from(categories).where(eq(categories.slug, s.categorySlug)).limit(1),
      db
        .select()
        .from(species)
        .where(and(eq(species.categorySlug, s.categorySlug), ne(species.slug, slug)))
        .limit(4),
    ]);

    return NextResponse.json({
      species: { ...s, views: (s.views ?? 0) + 1 },
      category: catRows[0] ?? null,
      related,
    });
  } catch (err) {
    console.error("species detail api error", err);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}
