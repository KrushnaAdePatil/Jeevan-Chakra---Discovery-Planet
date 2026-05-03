import { NextResponse } from "next/server";
import { CATEGORIES, getCategorySpecies } from "@/data";

export async function GET() {
  const payload = CATEGORIES.map((c) => ({
    ...c,
    count: getCategorySpecies(c.slug).length,
  }));
  return NextResponse.json({ categories: payload });
}
