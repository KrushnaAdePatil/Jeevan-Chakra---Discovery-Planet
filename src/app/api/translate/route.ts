import { NextRequest, NextResponse } from "next/server";

const translationCache = new Map<string, string>();

const ALLOWED_LANGS = new Set([
  "en",
  "hi",
  "mr",
  "bn",
  "ta",
  "te",
  "gu",
  "es",
  "fr",
  "de",
  "pt",
  "it",
  "ru",
  "ja",
  "ko",
  "zh-CN",
  "ar",
]);

async function translateOne(text: string, targetLang: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed || targetLang === "en") return text;

  const cacheKey = `${targetLang}:${trimmed}`;
  const cached = translationCache.get(cacheKey);
  if (cached) return cached;

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
      targetLang
    )}&dt=t&q=${encodeURIComponent(trimmed)}`;
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return text;
    const data = await res.json();
    const segments: Array<[string]> = Array.isArray(data?.[0]) ? data[0] : [];
    const translated = segments.map((seg) => seg?.[0] ?? "").join("").trim();
    if (translated) {
      translationCache.set(cacheKey, translated);
      return translated;
    }
  } catch {
    // fallback to original English text
  }
  return text;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const targetLang = typeof body?.targetLang === "string" ? body.targetLang : "en";
    const texts: unknown = body?.texts;

    if (!ALLOWED_LANGS.has(targetLang) || !Array.isArray(texts)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const safeTexts = texts
      .slice(0, 40)
      .map((t) => (typeof t === "string" ? t : ""));

    if (targetLang === "en") {
      return NextResponse.json({ translations: safeTexts });
    }

    const translations = await Promise.all(
      safeTexts.map((t) => translateOne(t, targetLang))
    );

    return NextResponse.json({ translations });
  } catch {
    return NextResponse.json({ error: "Translation failed" }, { status: 500 });
  }
}
