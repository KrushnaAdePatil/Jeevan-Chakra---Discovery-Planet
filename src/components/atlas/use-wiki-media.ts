"use client";

import { useEffect, useState } from "react";

const thumbCache = new Map<string, string | null>();
const galleryCache = new Map<string, string[]>();
const videoCache = new Map<string, { videoId: string; title: string } | null>();

// Micro-batch queue so 12–50 cards coalesce into ONE single API request!
let batchQueue = new Map<string, Array<(url: string | null) => void>>();
let batchTimer: ReturnType<typeof setTimeout> | null = null;

function flushBatch() {
  const current = batchQueue;
  batchQueue = new Map();
  batchTimer = null;

  const titles = Array.from(current.keys());
  if (titles.length === 0) return;

  // Split into chunks of 40 max for Wikipedia API limits
  for (let i = 0; i < titles.length; i += 40) {
    const chunk = titles.slice(i, i + 40);
    fetch(`/api/wiki-media?titles=${encodeURIComponent(chunk.join("|"))}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const map: Record<string, string | null> = data?.thumbnails ?? {};
        for (const t of chunk) {
          const url = map[t] ?? null;
          thumbCache.set(t, url);
          const callbacks = current.get(t) ?? [];
          for (const cb of callbacks) cb(url);
        }
      })
      .catch(() => {
        for (const t of chunk) {
          thumbCache.set(t, null);
          const callbacks = current.get(t) ?? [];
          for (const cb of callbacks) cb(null);
        }
      });
  }
}

export function requestBatchedThumbnail(wikiTitle: string): Promise<string | null> {
  if (thumbCache.has(wikiTitle)) {
    return Promise.resolve(thumbCache.get(wikiTitle) ?? null);
  }
  return new Promise((resolve) => {
    const existing = batchQueue.get(wikiTitle) ?? [];
    existing.push(resolve);
    batchQueue.set(wikiTitle, existing);
    if (!batchTimer) {
      batchTimer = setTimeout(flushBatch, 25);
    }
  });
}

export async function prefetchBatchThumbnails(wikiTitles: string[]) {
  const missing = wikiTitles.filter((t) => !thumbCache.has(t));
  if (missing.length === 0) return;
  for (let i = 0; i < missing.length; i += 40) {
    const chunk = missing.slice(i, i + 40);
    try {
      const r = await fetch(
        `/api/wiki-media?titles=${encodeURIComponent(chunk.join("|"))}`
      );
      if (!r.ok) continue;
      const data = await r.json();
      const map: Record<string, string | null> = data?.thumbnails ?? {};
      for (const t of chunk) {
        thumbCache.set(t, map[t] ?? null);
      }
    } catch {
      // ignore
    }
  }
}

export async function fetchWikiGallery(
  wikiTitle: string,
  primaryImage?: string
): Promise<string[]> {
  if (galleryCache.has(wikiTitle)) return galleryCache.get(wikiTitle)!;
  const results = new Set<string>();
  if (primaryImage) results.add(primaryImage);

  try {
    const res = await fetch(
      `/api/wiki-media?gallery=${encodeURIComponent(wikiTitle)}`
    );
    if (res.ok) {
      const data = await res.json();
      for (const url of data?.images ?? []) {
        results.add(url);
      }
    }
  } catch {
    // ignore
  }

  const arr = Array.from(results);
  galleryCache.set(wikiTitle, arr);
  return arr;
}

export function useWikiThumbnail(wikiTitle: string, initial?: string) {
  const [url, setUrl] = useState<string | null>(
    initial ?? (thumbCache.has(wikiTitle) ? thumbCache.get(wikiTitle) ?? null : null)
  );
  const [loading, setLoading] = useState(!url);

  useEffect(() => {
    let active = true;
    if (initial) {
      setUrl(initial);
      setLoading(false);
      return;
    }
    if (thumbCache.has(wikiTitle)) {
      setUrl(thumbCache.get(wikiTitle) ?? null);
      setLoading(false);
      return;
    }
    setLoading(true);
    requestBatchedThumbnail(wikiTitle).then((u) => {
      if (!active) return;
      setUrl(u);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [wikiTitle, initial]);

  return { url, loading };
}

export function useWikiGallery(wikiTitle: string, primaryImage?: string) {
  const [images, setImages] = useState<string[]>(
    primaryImage ? [primaryImage] : []
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchWikiGallery(wikiTitle, primaryImage).then((arr) => {
      if (!active) return;
      setImages(arr);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [wikiTitle, primaryImage]);

  return { images, loading };
}

export function useYouTubeVideo(name: string, scientificName: string) {
  const q = `${name} ${scientificName} 4K wildlife documentary`;
  const [video, setVideo] = useState<{ videoId: string; title: string } | null>(
    videoCache.has(q) ? videoCache.get(q) ?? null : null
  );
  const [loading, setLoading] = useState(!videoCache.has(q));

  useEffect(() => {
    let active = true;
    if (videoCache.has(q)) {
      setVideo(videoCache.get(q) ?? null);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch(
      `/api/youtube-video?name=${encodeURIComponent(name)}&q=${encodeURIComponent(q)}`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active) return;
        const v = d?.video ?? null;
        videoCache.set(q, v);
        setVideo(v);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        videoCache.set(q, null);
        setVideo(null);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [name, q]);

  return { video, loading };
}
