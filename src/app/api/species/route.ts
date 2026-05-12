import { NextRequest, NextResponse } from "next/server";
import { ALL_SPECIES } from "@/data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const diet = searchParams.get("diet");
  const q = searchParams.get("q")?.trim().toLowerCase();
  const limit = Math.min(Number(searchParams.get("limit") ?? 300), 500);

  let results = ALL_SPECIES;
  if (category) results = results.filter((s) => s.categorySlug === category);
  if (diet) results = results.filter((s) => s.diet.toLowerCase() === diet.toLowerCase());
  if (q) {
    results = results.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.scientificName.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({
    total: results.length,
    species: results.slice(0, limit),
  });
}
