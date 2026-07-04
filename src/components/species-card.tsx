import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import StatusBadge from "./status-badge";
import type { Species } from "@/lib/types";

export default function SpeciesCard({
  species,
  categoryName,
  index = 0,
}: {
  species: Species;
  categoryName?: string;
  index?: number;
}) {
  const image = species.images?.[0];
  return (
    <Link
      href={`/species/${species.slug}`}
      className="card-hover group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-card"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-raised">
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.url}
            alt={image.alt}
            loading="lazy"
            className="frame-img h-full w-full object-cover"
          />
        )}
        <div className="vignette-bottom absolute inset-0" />
        <div className="absolute left-3 top-3">
          <StatusBadge code={species.status} />
        </div>
        <span className="absolute bottom-3 right-3 flex h-8 w-8 translate-y-2 items-center justify-center rounded-full bg-bg/80 text-ink opacity-0 backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={15} />
        </span>
      </div>
      <div className="flex flex-1 flex-col px-5 py-4">
        {categoryName && (
          <span className="text-[10px] uppercase tracking-[0.22em] text-faint">{categoryName}</span>
        )}
        <h3 className="font-display mt-1 text-lg font-semibold leading-snug text-ink">
          {species.commonName}
        </h3>
        <p className="latin mt-0.5 text-[13px] text-dim">{species.scientificName}</p>
        {species.marathiName && (
          <p className="mt-1.5 text-[12px] text-faint">{species.marathiName}</p>
        )}
        <div className="mt-auto flex items-center gap-2 pt-3 text-[11px] text-faint">
          <span className="truncate">{species.habitatType ?? species.dietType ?? ""}</span>
        </div>
      </div>
    </Link>
  );
}
