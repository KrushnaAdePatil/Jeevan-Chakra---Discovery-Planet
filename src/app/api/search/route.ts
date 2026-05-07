import { NextResponse, type NextRequest } from "next/server";
import { ilike, or, asc } from "drizzle-orm";
import { db } from "@/db";
import { species } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 2) return NextResponse.json({ results: [] });

  const like = `%${q}%`;
  try {
    const rows = await db
      .select({
        slug: species.slug,
        commonName: species.commonName,
        scientificName: species.scientificName,
        marathiName: species.marathiName,
        categorySlug: species.categorySlug,
        status: species.status,
      })
      .from(species)
      .where(
        or(
          ilike(species.commonName, like),
          ilike(species.scientificName, like),
          ilike(species.marathiName, like),
          ilike(species.hindiName, like),
        ),
      )
      .orderBy(asc(species.commonName))
      .limit(8);

    return NextResponse.json({ results: rows });
  } catch {
    return NextResponse.json({ results: [] });
  }
}
