import { Suspense } from "react";
import type { Metadata } from "next";
import Explorer from "@/components/explorer";

export const metadata: Metadata = {
  title: "Explore All Species",
  description:
    "Search and filter every species dossier in the JeevSrushti archive — by kingdom, habitat, diet and IUCN conservation status.",
};

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="page-shell min-h-[60vh] py-16">
          <div className="h-10 w-72 animate-pulse rounded-lg bg-card" />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-2xl border border-line bg-card" />
            ))}
          </div>
        </div>
      }
    >
      <Explorer />
    </Suspense>
  );
}
