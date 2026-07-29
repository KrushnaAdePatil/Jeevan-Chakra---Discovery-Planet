import Link from "next/link";
import { Ghost } from "lucide-react";

export default function NotFound() {
  return (
    <main className="page-shell flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-line-strong text-faint">
        <Ghost size={26} strokeWidth={1.5} />
      </span>
      <h1 className="font-display mt-8 text-4xl font-semibold tracking-tight md:text-6xl">
        This trail has gone cold
      </h1>
      <p className="mt-4 max-w-md text-[14px] leading-relaxed text-dim">
        The page you&apos;re tracking may have been moved, renamed, or — like
        the dodo — simply isn&apos;t with us anymore.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-accent px-7 py-3 text-[13px] font-semibold text-accent-ink transition-transform hover:scale-[1.03]"
        >
          Return to base camp
        </Link>
        <Link
          href="/explore"
          className="rounded-full border border-line px-7 py-3 text-[13px] text-dim transition-colors hover:border-line-strong hover:text-ink"
        >
          Browse the archive
        </Link>
      </div>
    </main>
  );
}
