import Link from "next/link";
import { Sprout } from "lucide-react";

const KINGDOM_LINKS = [
  ["Mammals", "/category/mammals"],
  ["Birds", "/category/birds"],
  ["Fishes", "/category/fishes"],
  ["Reptiles", "/category/reptiles"],
  ["Plants & Trees", "/category/plants"],
  ["Butterflies", "/category/butterflies"],
  ["Insects", "/category/insects"],
  ["Marine Life", "/category/marine-life"],
  ["Extinct Worlds", "/category/extinct"],
];

const EXPLORE_LINKS = [
  ["All Species", "/explore"],
  ["Field Quiz", "/quiz"],
  ["Endangered Species", "/explore?status=EN"],
  ["Ocean Realm", "/explore?habitat=Ocean"],
  ["About the Project", "/about"],
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-raised">
      <div className="page-shell py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-accent">
                <Sprout size={17} strokeWidth={1.7} />
              </span>
              <span className="font-display text-xl font-semibold">JeevSrushti</span>
            </div>
            <p className="mt-4 max-w-md text-[13px] leading-relaxed text-dim">
              <span className="latin">जीवसृष्टी</span> — “the creation of life”. A
              museum-grade digital natural history archive documenting Earth’s
              biodiversity, from monarch wings to blue whale hearts, in English,
              Marathi and Latin.
            </p>
            <p className="mt-5 text-[11px] uppercase tracking-[0.25em] text-faint">
              Photography · Pexels community — Science · IUCN, GBIF, EOL
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 md:col-span-2 md:grid-cols-2">
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-faint">Kingdoms</p>
              <ul className="mt-4 space-y-2.5 text-[13px] text-dim">
                {KINGDOM_LINKS.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="link-line transition-colors hover:text-ink">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-faint">Explore</p>
              <ul className="mt-4 space-y-2.5 text-[13px] text-dim">
                {EXPLORE_LINKS.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="link-line transition-colors hover:text-ink">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-[11px] text-faint md:flex-row md:items-center md:justify-between">
          <span>© 2026 JeevSrushti — A biodiversity atlas for students, researchers & the endlessly curious.</span>
          <span>Built with Next.js · PostgreSQL · Drizzle ORM</span>
        </div>
      </div>
    </footer>
  );
}
