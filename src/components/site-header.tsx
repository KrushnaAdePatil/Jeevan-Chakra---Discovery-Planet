"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Bird, ChevronDown, FlaskConical, Menu, Search, Sprout, X } from "lucide-react";
import ThemeToggle from "./theme-toggle";
import CategoryIcon from "./category-icon";
import type { Category } from "@/lib/types";

export default function SiteHeader() {
  const router = useRouter();
  const [cats, setCats] = useState<Category[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.categories) setCats(d.categories);
      })
      .catch(() => {});
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/explore?q=${encodeURIComponent(q.trim())}` : "/explore");
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-xl">
      <div className="page-shell flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-accent transition-colors group-hover:border-accent">
            <Sprout size={17} strokeWidth={1.7} />
          </span>
          <span className="leading-none">
            <span className="font-display block text-[17px] font-semibold tracking-tight">
              JeevSrushti
            </span>
            <span className="mt-0.5 block text-[9px] uppercase tracking-[0.3em] text-faint">
              Encyclopedia of Life
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-[13px] tracking-wide text-dim lg:flex">
          <Link href="/explore" className="link-line transition-colors hover:text-ink">
            Explore All
          </Link>
          <Link href="/wildlife" className="link-line flex items-center gap-1.5 transition-colors hover:text-ink">
            <Bird size={13} /> Animals & Birds
          </Link>
          <div
            className="relative"
            onMouseEnter={() => setDropOpen(true)}
            onMouseLeave={() => setDropOpen(false)}
          >
            <button
              className="link-line flex items-center gap-1 transition-colors hover:text-ink"
              onFocus={() => setDropOpen(true)}
            >
              Kingdoms <ChevronDown size={13} className={dropOpen ? "rotate-180 transition-transform" : "transition-transform"} />
            </button>
            {dropOpen && (
              <div className="absolute left-1/2 top-full w-[34rem] -translate-x-1/2 pt-4">
                <div className="grid grid-cols-3 gap-1 rounded-2xl border border-line bg-raised p-3 shadow-2xl shadow-black/50">
                  {cats.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/category/${c.slug}`}
                      onClick={() => setDropOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-card"
                    >
                      <span className="text-accent">
                        <CategoryIcon name={c.icon} size={15} />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[12.5px] text-ink">{c.name}</span>
                        <span className="block truncate text-[10px] text-faint">{c.marathiName ?? c.estSpecies}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
          <Link href="/quiz" className="link-line flex items-center gap-1.5 transition-colors hover:text-ink">
            <FlaskConical size={13} /> Field Quiz
          </Link>
          <Link href="/about" className="link-line transition-colors hover:text-ink">
            About
          </Link>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <form onSubmit={submit} className="group relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search species, Latin names…"
              className="h-9 w-60 rounded-full border border-line bg-card pl-9 pr-4 text-[12.5px] text-ink placeholder:text-faint focus:border-line-strong focus:outline-none"
            />
          </form>
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            aria-label="Menu"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-dim"
          >
            {menuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-line bg-bg px-5 py-5 lg:hidden">
          <form onSubmit={submit} className="relative mb-4">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search species…"
              className="h-10 w-full rounded-full border border-line bg-card pl-9 pr-4 text-sm focus:outline-none"
            />
          </form>
          <div className="grid grid-cols-2 gap-1">
            <Link href="/explore" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-dim hover:bg-card hover:text-ink">Explore All Species</Link>
            <Link href="/wildlife" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-dim hover:bg-card hover:text-ink">Animals & Birds</Link>
            <Link href="/quiz" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-dim hover:bg-card hover:text-ink">Field Quiz</Link>
            <Link href="/about" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-dim hover:bg-card hover:text-ink">About</Link>
            {cats.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-dim hover:bg-card hover:text-ink"
              >
                <CategoryIcon name={c.icon} size={14} /> {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
