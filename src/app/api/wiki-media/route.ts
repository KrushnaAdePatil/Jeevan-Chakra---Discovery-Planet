import { NextRequest, NextResponse } from "next/server";

const USER_AGENT =
  "JeevanChakraAtlas/1.0 (https://localhost:3000; educational wildlife encyclopedia)";

const thumbCache = new Map<string, string | null>();
const galleryCache = new Map<string, string[]>();

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const titlesParam = searchParams.get("titles");
  const galleryTitle = searchParams.get("gallery");

  // 1) Multi-image gallery lookup for a single species
  if (galleryTitle) {
    const key = galleryTitle.trim();
    if (galleryCache.has(key)) {
      return NextResponse.json({ title: key, images: galleryCache.get(key)! });
    }

    const found = new Set<string>();
    try {
      // First get the canonical lead thumbnail
      const leadRes = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&pithumbsize=960&titles=${encodeURIComponent(
          key
        )}`,
        { headers: { "User-Agent": USER_AGENT } }
      );
      if (leadRes.ok) {
        const d = await leadRes.json();
        const pages = Object.values(d?.query?.pages ?? {}) as Array<{
          thumbnail?: { source?: string };
        }>;
        const lead = pages[0]?.thumbnail?.source;
        if (lead) found.add(lead);
      }

      // Then fetch media-list for extra photos
      const mediaRes = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/media-list/${encodeURIComponent(
          key
        )}`,
        { headers: { "User-Agent": USER_AGENT } }
      );
      if (mediaRes.ok) {
        const m = await mediaRes.json();
        const items: Array<{
          type?: string;
          title?: string;
          srcset?: Array<{ src?: string }>;
        }> = m?.items ?? [];
        for (const item of items) {
          if (item.type !== "image") continue;
          const t = (item.title ?? "").toLowerCase();
          if (
            t.includes("map") ||
            t.includes("range") ||
            t.includes("status") ||
            t.includes("distribution") ||
            t.includes("icon") ||
            t.includes("logo") ||
            t.includes("diagram") ||
            t.includes("chart") ||
            t.includes("skull") ||
            t.includes("coat") ||
            t.endsWith(".svg") ||
            t.endsWith(".png")
          ) {
            continue;
          }
          const raw =
            item.srcset?.[item.srcset.length - 1]?.src ?? item.srcset?.[0]?.src;
          if (!raw) continue;
          const url = raw.startsWith("//") ? `https:${raw}` : raw;
          if (/\.svg(\?|$)/i.test(url)) continue;
          found.add(url);
          if (found.size >= 6) break;
        }
      }
    } catch {
      // ignore errors gracefully
    }

    const images = Array.from(found);
    galleryCache.set(key, images);
    return NextResponse.json({ title: key, images });
  }

  // 2) Batch thumbnail lookup for up to 50 species at once
  if (titlesParam) {
    const requested = titlesParam
      .split("|")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 50);

    const results: Record<string, string | null> = {};
    const missing: string[] = [];

    for (const t of requested) {
      if (thumbCache.has(t)) {
        results[t] = thumbCache.get(t) ?? null;
      } else {
        missing.push(t);
      }
    }

    if (missing.length > 0) {
      // Query Wikipedia in batches of 50 with redirects resolved
      const apiUrl = `https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=640&titles=${encodeURIComponent(
        missing.join("|")
      )}`;

      try {
        const res = await fetch(apiUrl, {
          headers: { "User-Agent": USER_AGENT },
        });
        if (res.ok) {
          const data = await res.json();
          const normalizedMap = new Map<string, string>();
          for (const n of data?.query?.normalized ?? []) {
            normalizedMap.set(n.to, n.from);
          }
          const redirectMap = new Map<string, string>();
          for (const r of data?.query?.redirects ?? []) {
            redirectMap.set(r.to, r.from);
          }

          const pages = Object.values(data?.query?.pages ?? {}) as Array<{
            title?: string;
            thumbnail?: { source?: string };
          }>;

          for (const p of pages) {
            if (!p.title) continue;
            const thumb = p.thumbnail?.source ?? null;
            // Trace back through redirects + normalized titles
            const candidates = new Set<string>([p.title]);
            const fromRedir = redirectMap.get(p.title);
            if (fromRedir) {
              candidates.add(fromRedir);
              const fromNorm = normalizedMap.get(fromRedir);
              if (fromNorm) candidates.add(fromNorm);
            }
            const fromNormDirect = normalizedMap.get(p.title);
            if (fromNormDirect) candidates.add(fromNormDirect);

            // Also match underscore versions
            for (const c of Array.from(candidates)) {
              candidates.add(c.replace(/ /g, "_"));
            }

            for (const reqTitle of missing) {
              if (
                candidates.has(reqTitle) ||
                candidates.has(decodeURIComponent(reqTitle)) ||
                candidates.has(reqTitle.replace(/_/g, " "))
              ) {
                results[reqTitle] = thumb;
                thumbCache.set(reqTitle, thumb);
              }
            }
          }
        }
      } catch {
        // leave missing as null
      }

      // Mark any still unresolved so we don't thrash
      for (const m of missing) {
        if (!(m in results)) {
          results[m] = null;
        }
      }
    }

    return NextResponse.json({ thumbnails: results });
  }

  return NextResponse.json(
    { error: "Provide ?titles=... or ?gallery=..." },
    { status: 400 }
  );
}
