import { NextRequest, NextResponse } from "next/server";

const videoCache = new Map<string, { videoId: string; title: string } | null>();

// Verified high-quality wildlife documentary fallbacks
const CURATED: Record<string, { videoId: string; title: string }> = {
  lion: { videoId: "OMkEVX23BdM", title: "Lions 101 | National Geographic" },
  tiger: { videoId: "FK3dav4bA4s", title: "Tigers 101 | National Geographic" },
  leopard: { videoId: "kR5Q7iR7g9E", title: "Leopards 4K Wildlife Documentary" },
  cheetah: { videoId: "N7e_lDDojas", title: "Cheetahs 101 | National Geographic" },
  elephant: { videoId: "Aw6GkiCvcWs", title: "Elephants 101 | National Geographic" },
  "african elephant": { videoId: "Aw6GkiCvcWs", title: "Elephants 101 | National Geographic" },
  "polar bear": { videoId: "1zRGzlWqce4", title: "Polar Bears 101 | National Geographic" },
  "giant panda": { videoId: "dqT-UlYlg1s", title: "Giant Pandas 101 | National Geographic" },
  "great white shark": { videoId: "4HGNqFdaD34", title: "Great White Shark 101 | Nat Geo" },
  "t-rex": { videoId: "r2i4oJ0v6B8", title: "T-Rex Documentary" },
  whales: { videoId: "bgiPTUyBLxI", title: "Blue Whales 101 | National Geographic" },
  eagles: { videoId: "BEgE6mC3g3E", title: "Bald Eagles 101 | National Geographic" },
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const name = searchParams.get("name")?.trim() ?? "";
  const q = searchParams.get("q")?.trim() || `${name} wildlife documentary 4K`;

  if (!q) {
    return NextResponse.json({ error: "Missing q param" }, { status: 400 });
  }

  const cacheKey = q.toLowerCase();
  if (videoCache.has(cacheKey)) {
    return NextResponse.json({ query: q, video: videoCache.get(cacheKey) });
  }

  try {
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
      q
    )}`;
    const res = await fetch(searchUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (res.ok) {
      const html = await res.text();
      // Extract the first real videoId from YouTube's ytInitialData payload
      const matches = html.matchAll(/"videoRenderer":\{"videoId":"([a-zA-Z0-9_-]{11})"/g);
      for (const m of matches) {
        const videoId = m[1];
        if (videoId) {
          const result = { videoId, title: `${name || q} · HD Wildlife Documentary` };
          videoCache.set(cacheKey, result);
          return NextResponse.json({ query: q, video: result });
        }
      }
      // Fallback regex if structure shifts
      const altMatch = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/);
      if (altMatch?.[1]) {
        const result = { videoId: altMatch[1], title: `${name || q} · HD Wildlife Documentary` };
        videoCache.set(cacheKey, result);
        return NextResponse.json({ query: q, video: result });
      }
    }
  } catch {
    // fall through to curated
  }

  const curated = CURATED[name.toLowerCase()] ?? null;
  videoCache.set(cacheKey, curated);
  return NextResponse.json({ query: q, video: curated });
}
