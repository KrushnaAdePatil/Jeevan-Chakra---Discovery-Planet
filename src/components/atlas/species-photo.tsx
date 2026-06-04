"use client";

import { useState } from "react";
import { useWikiThumbnail } from "./use-wiki-media";
import { Sparkles } from "lucide-react";

interface SpeciesPhotoProps {
  name: string;
  wikiTitle: string;
  initialImage?: string;
  accent?: string;
  className?: string;
  imgClassName?: string;
}

export default function SpeciesPhoto({
  name,
  wikiTitle,
  initialImage,
  accent = "#f59e0b",
  className = "",
  imgClassName = "",
}: SpeciesPhotoProps) {
  const { url, loading } = useWikiThumbnail(wikiTitle, initialImage);
  const [failed, setFailed] = useState(false);

  const showImg = url && !failed;

  return (
    <div
      className={`relative overflow-hidden bg-slate-900 ${className}`}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${accent}33, #0b1218 75%)`,
      }}
    >
      {showImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-transform duration-700 ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
          <div
            className={`mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 ${
              loading ? "animate-pulse" : ""
            }`}
          >
            <Sparkles className="h-4 w-4" style={{ color: accent }} />
          </div>
          <span className="text-[11px] font-medium tracking-wide text-white/60 line-clamp-2">
            {name}
          </span>
        </div>
      )}
    </div>
  );
}
