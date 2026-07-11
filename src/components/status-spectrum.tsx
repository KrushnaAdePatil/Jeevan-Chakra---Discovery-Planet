"use client";

import { useEffect, useState } from "react";
import { STATUS_META, type StatusCode, type Species } from "@/lib/types";

const ORDER: StatusCode[] = ["LC", "NT", "VU", "EN", "CR", "EW", "EX", "NE"];

export default function StatusSpectrum() {
  const [counts, setCounts] = useState<Partial<Record<StatusCode, number>>>({});
  const [total, setTotal] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/species?limit=200")
      .then((r) => r.json())
      .then((d) => {
        const list: Species[] = d.species ?? [];
        const c: Partial<Record<StatusCode, number>> = {};
        for (const s of list) {
          const k = (s.status ?? "NE") as StatusCode;
          c[k] = (c[k] ?? 0) + 1;
        }
        setCounts(c);
        setTotal(list.length);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  return (
    <div>
      <div className="flex h-3.5 w-full overflow-hidden rounded-full border border-line">
        {ORDER.filter((k) => (counts[k] ?? 0) > 0).map((k) => (
          <div
            key={k}
            className="h-full transition-all duration-1000"
            style={{
              width: `${((counts[k] ?? 0) / Math.max(total, 1)) * 100}%`,
              backgroundColor: STATUS_META[k].hue,
            }}
            title={`${STATUS_META[k].label}: ${counts[k]}`}
          />
        ))}
        {!loaded && <div className="h-full w-full animate-pulse bg-card" />}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {ORDER.filter((k) => k !== "EW") .map((k) => (
          <div key={k} className="rounded-xl border border-line bg-card p-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_META[k].hue }} />
              <span className="text-[11px] uppercase tracking-[0.18em] text-faint">{k}</span>
              <span className="font-display ml-auto text-lg font-semibold tabular text-ink">
                {counts[k] ?? 0}
              </span>
            </div>
            <p className="mt-1.5 text-[12px] font-medium text-ink">{STATUS_META[k].label}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-faint">{STATUS_META[k].blurb}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
