import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bird, PawPrint, ShieldCheck } from "lucide-react";
import WildlifeAtlas from "@/components/wildlife-atlas";

export const metadata: Metadata = { title: "Animals & Birds", description: "An animated field guide to mammals and birds, with conservation-rich species dossiers." };

export default function WildlifePage() {
  return <main className="min-h-screen bg-bg">
    <section className="relative overflow-hidden border-b border-line">
      <div className="absolute inset-0 wildlife-grid opacity-50" />
      <div className="page-shell relative py-20 md:py-28">
        <p className="text-[11px] uppercase tracking-[.38em] text-accent">The wildlife wing · 02 collections</p>
        <h1 className="font-display text-balance mt-5 max-w-4xl text-5xl font-semibold leading-[.96] tracking-tight md:text-7xl">Animals and birds,<br /><em className="font-light">close enough to wonder.</em></h1>
        <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-dim">A living library of mammals and birds—with vivid photography, conservation status, range, taxonomy, remarkable facts and long-form natural history.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/category/mammals" className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-[13px] font-semibold text-accent-ink transition hover:scale-[1.03]"><PawPrint size={15} /> Meet the mammals</Link>
          <Link href="/category/birds" className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-[13px] text-ink transition hover:border-accent hover:text-accent"><Bird size={15} /> Enter the bird archive</Link>
        </div>
      </div>
    </section>
    <WildlifeAtlas />
    <section className="page-shell grid gap-4 pb-24 md:grid-cols-3">
      {[[PawPrint, "Mammals", "Fur, milk and ingenuity—from tiny bats to blue whales.", "/category/mammals"], [Bird, "Birds", "Feathers, flight and songs shaped over 150 million years.", "/category/birds"], [ShieldCheck, "Conservation", "Every dossier pairs wonder with the urgency to protect it.", "/explore?status=EN"]].map(([Icon, title, text, href]) => { const Glyph = Icon as typeof PawPrint; return <Link href={href as string} key={title as string} className="card-hover group rounded-2xl border border-line bg-card p-6"><Glyph size={20} className="text-accent" /><h2 className="font-display mt-7 text-2xl font-semibold">{title as string}</h2><p className="mt-2 text-[13.5px] leading-relaxed text-dim">{text as string}</p><span className="mt-6 inline-flex items-center gap-1 text-[12px] text-accent">Browse collection <ArrowRight size={13} /></span></Link>})}
    </section>
  </main>;
}
