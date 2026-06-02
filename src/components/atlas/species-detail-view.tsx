"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe2,
  Heart,
  HeartPulse,
  Images,
  MapPin,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Utensils,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  STATUS_META,
  type CategoryMeta,
  type SpeciesRecord,
} from "@/data";
import { useWikiGallery, useYouTubeVideo } from "./use-wiki-media";
import {
  SUPPORTED_LANGUAGES,
  useSpeciesTranslation,
} from "./use-species-translation";
import { useFavorites } from "./use-favorites";

interface SpeciesDetailViewProps {
  species: SpeciesRecord;
  category: CategoryMeta;
  backLabel?: string;
  startWithPhotoPreview?: boolean;
  onBack: () => void;
  onPrevSpecies?: () => void;
  onNextSpecies?: () => void;
}

const SPEECH_LANG_MAP: Record<string, string> = {
  en: "en-US",
  hi: "hi-IN",
  mr: "mr-IN",
  bn: "bn-IN",
  ta: "ta-IN",
  te: "te-IN",
  gu: "gu-IN",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  pt: "pt-BR",
  it: "it-IT",
  ru: "ru-RU",
  ja: "ja-JP",
  ko: "ko-KR",
  "zh-CN": "zh-CN",
  ar: "ar-SA",
};

type StageMode = "video" | "gallery";

export default function SpeciesDetailView({
  species,
  category,
  backLabel,
  startWithPhotoPreview = false,
  onBack,
  onPrevSpecies,
  onNextSpecies,
}: SpeciesDetailViewProps) {
  const { images, loading: galleryLoading } = useWikiGallery(
    species.wikiTitle,
    species.image
  );
  const { video, loading: videoLoading } = useYouTubeVideo(
    species.name,
    species.scientificName
  );

  // Cleanly switches between Video (default autoplay) and Photo Gallery
  const [stageMode, setStageMode] = useState<StageMode>(
    startWithPhotoPreview ? "gallery" : "video"
  );
  const [surpriseCountdown, setSurpriseCountdown] = useState<number | null>(
    startWithPhotoPreview ? 5 : null
  );
  const [videoPaused, setVideoPaused] = useState(false);
  const [seekFeedback, setSeekFeedback] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const videoTimeRef = useRef(0);
  const volumeRef = useRef(100);
  const isYtPlayingRef = useRef(true);
  const autoPausedByTabRef = useRef(false);
  const videoDurationRef = useRef(0);
  const isMutedRef = useRef(false);
  const playbackRateRef = useRef(1);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const arrowStreakRef = useRef<{ key: string; count: number; time: number } | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const [lang, setLang] = useState<string>(() => {
    if (typeof window === "undefined") return "en";
    return window.localStorage.getItem("jeevan_chakra_lang") || "en";
  });
  const { content: tr, translating } = useSpeciesTranslation(species, lang);
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(species.slug);
  const [speaking, setSpeaking] = useState(false);
  const status = STATUS_META[species.status];

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const toggleSpeak = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const text = `${tr.name}. ${tr.summary} ${tr.labels.whatItEats}: ${tr.whatItEats} ${tr.facts[0] ?? ""}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = SPEECH_LANG_MAP[lang] ?? "en-US";
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [species.slug, lang]);

  // Listen to YouTube IFrame API time & playback state updates
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (typeof e.data !== "string" || !e.origin.includes("youtube.com")) return;
      try {
        const parsed = JSON.parse(e.data);
        const t = parsed?.info?.currentTime;
        if (typeof t === "number" && !Number.isNaN(t)) {
          videoTimeRef.current = t;
        }
        const ps = parsed?.info?.playerState;
        if (ps === 1) isYtPlayingRef.current = true;
        else if (ps === 2 || ps === 0) isYtPlayingRef.current = false;
        const vol = parsed?.info?.volume;
        if (typeof vol === "number" && !Number.isNaN(vol)) {
          volumeRef.current = vol;
        }
        const dur = parsed?.info?.duration;
        if (typeof dur === "number" && dur > 0) {
          videoDurationRef.current = dur;
        }
        const muted = parsed?.info?.muted;
        if (typeof muted === "boolean") {
          isMutedRef.current = muted;
        }
      } catch {
        // ignore non-JSON messages
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const sendYtCommand = (func: string, args: unknown[] = []) => {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func, args }),
        "*"
      );
    };

    const showFeedback = (msg: string) => {
      setSeekFeedback(msg);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = setTimeout(() => {
        feedbackTimerRef.current = null;
        setSeekFeedback(null);
      }, 700);
    };

    let holdOffset = 0;
    let isHolding = false;

    const seekBy = (delta: number, label?: string) => {
      const nextTime = Math.max(0, videoTimeRef.current + delta);
      videoTimeRef.current = nextTime;
      sendYtCommand("seekTo", [nextTime, true]);
      showFeedback(label ?? (delta > 0 ? "+10s ⏩" : "⏪ -10s"));
    };

    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON") return;

      const lower = e.key.toLowerCase();

      // Spacebar or 'K': Pause / Resume the website video
      if ((e.key === " " || e.code === "Space" || lower === "k") && stageMode === "video") {
        e.preventDefault();
        if (videoPaused) {
          setVideoPaused(false);
          isYtPlayingRef.current = true;
          showFeedback("▶ Playing");
          return;
        }
        if (video?.videoId) {
          if (isYtPlayingRef.current) {
            sendYtCommand("pauseVideo");
            isYtPlayingRef.current = false;
            showFeedback("⏸ Paused");
          } else {
            sendYtCommand("playVideo");
            isYtPlayingRef.current = true;
            showFeedback("▶ Playing");
          }
        }
        return;
      }

      // YouTube Shortcuts when video is playing: J (-10s), L (+10s), M (Mute), F (Fullscreen), 0-9 (%), </> (Speed)
      if (stageMode === "video" && !videoPaused && video?.videoId) {
        if (lower === "j") {
          e.preventDefault();
          seekBy(-10);
          return;
        }
        if (lower === "l") {
          e.preventDefault();
          seekBy(10);
          return;
        }
        if (lower === "m") {
          e.preventDefault();
          if (isMutedRef.current) {
            sendYtCommand("unMute");
            isMutedRef.current = false;
            showFeedback("🔊 Unmuted");
          } else {
            sendYtCommand("mute");
            isMutedRef.current = true;
            showFeedback("🔇 Muted");
          }
          return;
        }
        if (lower === "f") {
          e.preventDefault();
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          } else {
            stageContainerRef.current?.requestFullscreen?.().catch(() => {});
          }
          return;
        }
        if (e.key === ">" || e.key === "<") {
          e.preventDefault();
          const rates = [0.5, 0.75, 1, 1.25, 1.5, 2];
          const curIdx = rates.indexOf(playbackRateRef.current);
          const idx = curIdx >= 0 ? curIdx : 2;
          const nextIdx =
            e.key === ">"
              ? Math.min(rates.length - 1, idx + 1)
              : Math.max(0, idx - 1);
          const nextRate = rates[nextIdx];
          playbackRateRef.current = nextRate;
          sendYtCommand("setPlaybackRate", [nextRate]);
          showFeedback(`⚡ ${nextRate}x Speed`);
          return;
        }
        if (/^[0-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          const pct = Number(e.key) * 10;
          const dur = videoDurationRef.current;
          if (dur > 0) {
            const target = (dur * pct) / 100;
            videoTimeRef.current = target;
            sendYtCommand("seekTo", [target, true]);
          }
          showFeedback(`⏩ ${pct}%`);
          return;
        }
      }

      // ArrowUp / ArrowDown adjusts video volume (+/-10%)
      if ((e.key === "ArrowUp" || e.key === "ArrowDown") && stageMode === "video" && !videoPaused && video?.videoId) {
        e.preventDefault();
        const delta = e.key === "ArrowUp" ? 10 : -10;
        const nextVol = Math.max(0, Math.min(100, volumeRef.current + delta));
        volumeRef.current = nextVol;
        if (nextVol > 0) {
          sendYtCommand("unMute");
          isMutedRef.current = false;
        }
        sendYtCommand("setVolume", [nextVol]);
        showFeedback(nextVol === 0 ? "🔇 Muted (0%)" : `🔊 Volume ${nextVol}%`);
        return;
      }

      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();

      // Holding ArrowLeft / ArrowRight continuously fast-scrubs the video
      if (e.repeat) {
        arrowStreakRef.current = null;
        isHolding = true;
        if (stageMode === "video" && !videoPaused && video?.videoId) {
          const step = e.key === "ArrowRight" ? 8 : -8;
          holdOffset += step;
          seekBy(
            step,
            holdOffset > 0 ? `⏩ Fast Forward +${holdOffset}s` : `⏪ Fast Rewind ${holdOffset}s`
          );
        }
        return;
      }

      // 3 rapid consecutive presses without a break -> switch Previous / Next Species!
      const now = Date.now();
      const prev = arrowStreakRef.current;
      const nextCount =
        prev && prev.key === e.key && now - prev.time < 320 ? prev.count + 1 : 1;
      arrowStreakRef.current = { key: e.key, count: nextCount, time: now };

      if (nextCount >= 3) {
        arrowStreakRef.current = null;
        if (e.key === "ArrowLeft" && onPrevSpecies) onPrevSpecies();
        else if (e.key === "ArrowRight" && onNextSpecies) onNextSpecies();
        return;
      }

      if (stageMode === "video" && !videoPaused && video?.videoId) {
        seekBy(e.key === "ArrowRight" ? 10 : -10);
      } else if (stageMode === "gallery") {
        if (e.key === "ArrowRight") nextImg();
        else prevImg();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        if (isHolding) {
          isHolding = false;
          holdOffset = 0;
          arrowStreakRef.current = null;
        }
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, [onPrevSpecies, onNextSpecies, stageMode, videoPaused, video?.videoId, images.length]);

  const handleLangChange = (nextLang: string) => {
    setLang(nextLang);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("jeevan_chakra_lang", nextLang);
    }
  };

  useEffect(() => {
    setStageMode(startWithPhotoPreview ? "gallery" : "video");
    setSurpriseCountdown(startWithPhotoPreview ? 5 : null);
    setVideoPaused(false);
    setSeekFeedback(null);
    videoTimeRef.current = 0;
    isYtPlayingRef.current = true;
    autoPausedByTabRef.current = false;
    setActiveIdx(0);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [species.slug, startWithPhotoPreview]);

  // Auto-pause when switching tabs/sites, and auto-resume when returning!
  useEffect(() => {
    const sendCmd = (func: string) => {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func, args: [] }),
        "*"
      );
    };

    const pauseOnLeave = () => {
      if (stageMode === "video" && !videoPaused && isYtPlayingRef.current) {
        sendCmd("pauseVideo");
        isYtPlayingRef.current = false;
        autoPausedByTabRef.current = true;
      }
    };

    const resumeOnReturn = () => {
      if (stageMode === "video" && !videoPaused && autoPausedByTabRef.current) {
        autoPausedByTabRef.current = false;
        sendCmd("playVideo");
        isYtPlayingRef.current = true;
      }
    };

    const onVisibility = () => {
      if (document.hidden) pauseOnLeave();
      else resumeOnReturn();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", resumeOnReturn);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", resumeOnReturn);
    };
  }, [stageMode, videoPaused]);

  // Surprise Me flow: show photo for 5s, then automatically switch to video
  useEffect(() => {
    if (surpriseCountdown === null) return;
    if (surpriseCountdown <= 0) {
      setSurpriseCountdown(null);
      setStageMode("video");
      return;
    }
    const timer = setTimeout(() => {
      setSurpriseCountdown((c) => (c !== null ? c - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [surpriseCountdown]);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [activeIdx]);

  const resetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };
  const zoomIn = () => setZoom((z) => Math.min(5, +(z + 0.5).toFixed(2)));
  const zoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, +(z - 0.5).toFixed(2));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const currentImg = images[activeIdx] ?? species.image;
  const videoSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${species.name} ${species.scientificName} 8K wildlife documentary`
  )}`;

  const nextImg = () => {
    if (!images.length) return;
    setActiveIdx((i) => (i + 1) % images.length);
  };
  const prevImg = () => {
    if (!images.length) return;
    setActiveIdx((i) => (i - 1 + images.length) % images.length);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 1.04, y: 16 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-30 flex h-[100dvh] w-screen flex-col overflow-y-auto overflow-x-hidden bg-[#050a0e] text-white lg:overflow-hidden"
    >
      {/* Atmospheric Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 18% 20%, ${category.accent}55, transparent 52%), radial-gradient(circle at 88% 80%, #0ea5e933, transparent 50%)`,
        }}
      />

      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/70 px-3 py-2.5 backdrop-blur-xl sm:relative sm:bg-black/40 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            onClick={onBack}
            className="group flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-medium text-white transition hover:border-white/35 hover:bg-white/15 cursor-pointer sm:px-3.5"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span className="sm:hidden">{backLabel ? "Quiz" : "Back"}</span>
            <span className="hidden sm:inline">
              {backLabel ?? `Back to ${category.name}`}
            </span>
          </button>
          <div className="hidden h-4 w-px bg-white/15 sm:block" />
          <div className="min-w-0 max-w-[140px] truncate sm:max-w-none">
            <span className="font-display text-sm font-bold text-white sm:text-lg">
              {tr.name}
            </span>
            <span className="ml-2 hidden italic text-xs text-white/55 sm:inline">
              {species.scientificName}
            </span>
          </div>
        </div>

        {/* Language Selector + Listen + Save + Stage Mode Switcher */}
        <div className="flex flex-wrap shrink-0 items-center gap-1.5 sm:gap-2">

          <button
            onClick={toggleSpeak}
            aria-label={speaking ? "Stop narration" : "Listen to species info"}
            className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
              speaking
                ? "border-amber-400 bg-amber-400 text-slate-950"
                : "border-white/15 bg-black/50 text-white/80 hover:bg-white/15 hover:text-white"
            }`}
          >
            {speaking ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-sky-300" />
            )}
            <span className="hidden md:inline">{speaking ? "Stop" : "Listen"}</span>
          </button>

          <button
            onClick={() => toggleFavorite(species.slug)}
            aria-label={saved ? "Remove from saved" : "Save species"}
            className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
              saved
                ? "border-rose-400/60 bg-rose-500/25 text-rose-200"
                : "border-white/15 bg-black/50 text-white/80 hover:bg-white/15 hover:text-white"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${saved ? "fill-rose-400 text-rose-400" : ""}`} />
            <span className="hidden md:inline">{saved ? "Saved" : "Save"}</span>
          </button>

          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/50 px-2 py-1 sm:gap-1.5 sm:px-2.5">
            <Globe2 className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
            <select
              aria-label="Select species language"
              value={lang}
              onChange={(e) => handleLangChange(e.target.value)}
              className="max-w-[92px] truncate bg-transparent text-[11px] font-medium text-white outline-none cursor-pointer sm:max-w-none"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-slate-900 text-white">
                  {l.label}
                </option>
              ))}
            </select>
            {translating && (
              <span className="text-[10px] text-amber-300 animate-pulse">…</span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-black/50 p-1">
          {(
            [
              { id: "video", label: "Video", icon: Play },
              { id: "gallery", label: "Photos", icon: Images },
            ] as const
          ).map((m) => {
            const Icon = m.icon;
            const active = stageMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => {
                  setStageMode(m.id);
                  if (m.id === "video") setVideoPaused(false);
                }}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? "bg-amber-400 text-slate-950 shadow"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{m.label}</span>
              </button>
            );
          })}
          </div>
        </div>

        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <span
            className="rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
            style={{
              color: status.color,
              backgroundColor: status.bg,
              borderColor: `${status.color}55`,
            }}
          >
            {status.label}
          </span>
          <a
            href={videoSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setVideoPaused(true)}
            className="flex items-center gap-1 rounded-full border border-white/20 bg-white/8 px-3 py-1 text-[11px] font-medium text-white transition hover:bg-white/18"
          >
            <span>8K on YouTube</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </header>

      {/* Main 2-Column Split Cockpit (stacks smoothly on mobile) */}
      <main className="relative z-10 flex flex-col gap-3.5 p-3 sm:p-3.5 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:p-4">
        {/* LEFT (7 cols): Large Main Stage (Video / Photos) + Photo Strip */}
        <section className="flex min-w-0 flex-col gap-2.5 lg:col-span-7 lg:min-h-0">
          <div
            ref={stageContainerRef}
            className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl lg:aspect-auto lg:min-h-0 lg:flex-1"
          >
            <AnimatePresence mode="wait">
              {stageMode === "video" && (
                <motion.div
                  key="stage-video"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative h-full w-full"
                >
                  {videoPaused ? (
                    <div className="relative flex h-full w-full items-center justify-center bg-slate-950">
                      {currentImg && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={currentImg}
                          alt={tr.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover opacity-35"
                        />
                      )}
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/55 p-4 text-center backdrop-blur-sm">
                        <p className="text-xs font-medium text-white/80">
                          Website video stopped while watching on YouTube
                        </p>
                        <button
                          onClick={() => setVideoPaused(false)}
                          className="flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg transition hover:bg-amber-300 cursor-pointer"
                        >
                          <Play className="h-4 w-4 fill-current" />
                          <span>Resume Video</span>
                        </button>
                      </div>
                    </div>
                  ) : video?.videoId ? (
                    <iframe
                      ref={iframeRef}
                      key={video.videoId}
                      onLoad={() => {
                        const sendListening = () =>
                          iframeRef.current?.contentWindow?.postMessage(
                            JSON.stringify({ event: "listening" }),
                            "*"
                          );
                        sendListening();
                        setTimeout(sendListening, 350);
                      }}
                      src={`https://www.youtube.com/embed/${video.videoId}?autoplay=1&mute=0&enablejsapi=1&rel=0&modestbranding=1&vq=hd2160&playsinline=1`}
                      title={`${species.name} 8K Wildlife Video`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  ) : videoLoading ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-slate-950 text-white/60">
                      <Play className="mb-3 h-10 w-10 animate-pulse text-amber-400" />
                      <p className="text-xs uppercase tracking-[0.2em]">
                        Loading {species.name} HD documentary…
                      </p>
                    </div>
                  ) : currentImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentImg}
                      alt={species.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover animate-kenburns"
                    />
                  ) : null}

                  <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/20 bg-black/65 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-amber-300 backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                    Direct Play · {species.name} Video
                  </div>

                  <AnimatePresence>
                    {seekFeedback && (
                      <motion.div
                        key={seekFeedback}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.14 }}
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        <div className="rounded-full border border-amber-300/60 bg-black/80 px-5 py-2.5 text-base font-bold text-amber-300 shadow-2xl backdrop-blur-md">
                          {seekFeedback}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {stageMode === "gallery" && (
                <motion.div
                  key="stage-gallery"
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  onWheel={(e) => {
                    e.preventDefault();
                    const delta = e.deltaY < 0 ? 0.35 : -0.35;
                    setZoom((z) => {
                      const next = Math.min(5, Math.max(1, +(z + delta).toFixed(2)));
                      if (next === 1) setPan({ x: 0, y: 0 });
                      return next;
                    });
                  }}
                  onDoubleClick={() => {
                    if (zoom > 1) {
                      resetZoom();
                    } else {
                      setZoom(2.5);
                    }
                  }}
                  onPointerDown={(e) => {
                    if (zoom <= 1) return;
                    setDragging(true);
                    dragStartRef.current = {
                      x: e.clientX,
                      y: e.clientY,
                      panX: pan.x,
                      panY: pan.y,
                    };
                    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (!dragging || zoom <= 1) return;
                    const maxOffset = (zoom - 1) * 260;
                    const nx = Math.max(
                      -maxOffset,
                      Math.min(maxOffset, dragStartRef.current.panX + (e.clientX - dragStartRef.current.x))
                    );
                    const ny = Math.max(
                      -maxOffset,
                      Math.min(maxOffset, dragStartRef.current.panY + (e.clientY - dragStartRef.current.y))
                    );
                    setPan({ x: nx, y: ny });
                  }}
                  onPointerUp={() => setDragging(false)}
                  onPointerCancel={() => setDragging(false)}
                  className={`relative h-full w-full overflow-hidden select-none ${
                    zoom > 1
                      ? dragging
                        ? "cursor-grabbing touch-none"
                        : "cursor-grab touch-none"
                      : "cursor-zoom-in"
                  }`}
                >
                  {currentImg ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentImg}
                      alt={tr.name}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      style={{
                        transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                        transition: dragging ? "none" : "transform 0.18s ease-out",
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-white/50">
                      <Sparkles className="mr-2 h-5 w-5 animate-pulse text-amber-300" />
                      Loading high-res photography…
                    </div>
                  )}

                  {/* Zoom Controls (Top Right) */}
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className="absolute right-3 top-3 z-20 flex items-center gap-1 rounded-full border border-white/20 bg-black/70 p-1 backdrop-blur-md"
                  >
                    <button
                      onClick={zoomOut}
                      disabled={zoom <= 1}
                      aria-label="Zoom out"
                      className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <ZoomOut className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[42px] text-center text-[11px] font-semibold tabular-nums text-amber-300">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      onClick={zoomIn}
                      disabled={zoom >= 5}
                      aria-label="Zoom in"
                      className="flex h-7 w-7 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white disabled:opacity-35 cursor-pointer"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </button>
                    {zoom > 1 && (
                      <button
                        onClick={resetZoom}
                        aria-label="Reset zoom"
                        className="flex h-7 items-center gap-1 rounded-full bg-amber-400/20 px-2.5 text-[10px] font-semibold text-amber-200 transition hover:bg-amber-400/35 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>

                  <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] text-white/75 backdrop-blur-md">
                    {zoom > 1 ? "Drag to pan · Scroll to zoom" : "Scroll or double-click to zoom"}
                  </div>

                  {surpriseCountdown !== null && (
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      className="absolute left-3 bottom-20 z-20 flex items-center gap-2 rounded-full border border-amber-400/50 bg-black/80 px-3 py-1.5 text-[11px] font-semibold text-amber-200 backdrop-blur-md sm:bottom-16"
                    >
                      <Play className="h-3 w-3 fill-amber-300 text-amber-300 animate-pulse" />
                      <span>Playing video in {surpriseCountdown}s…</span>
                      <button
                        onClick={() => setSurpriseCountdown(null)}
                        className="ml-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-white hover:bg-white/25 cursor-pointer"
                      >
                        Stay on Photo
                      </button>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300">
                        Photo {activeIdx + 1} of {Math.max(1, images.length)}
                      </p>
                      <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                        {tr.name}
                      </h2>
                    </div>
                    {images.length > 1 && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={prevImg}
                          aria-label="Previous photo"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-md hover:bg-white/20 cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          onClick={nextImg}
                          aria-label="Next photo"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-md hover:bg-white/20 cursor-pointer"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Multiple-Images Gallery Strip */}
          <div className="flex h-20 shrink-0 items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => {
                setStageMode("video");
                setVideoPaused(false);
              }}
              className={`relative flex h-full w-28 shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border transition cursor-pointer ${
                stageMode === "video"
                  ? "border-amber-400 bg-amber-400/20 ring-2 ring-amber-400/40"
                  : "border-white/15 bg-white/5 hover:bg-white/12"
              }`}
            >
              <Play className="h-5 w-5 text-amber-300 fill-current" />
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                Play Video
              </span>
            </button>

            {images.map((url, idx) => (
              <button
                key={url + idx}
                onClick={() => {
                  setActiveIdx(idx);
                  setStageMode("gallery");
                }}
                className={`relative h-full w-28 shrink-0 overflow-hidden rounded-xl border transition cursor-pointer ${
                  stageMode === "gallery" && idx === activeIdx
                    ? "border-amber-400 ring-2 ring-amber-400/40"
                    : "border-white/15 opacity-75 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`${species.name} photo ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}

            {galleryLoading && images.length < 2 && (
              <div className="flex h-full w-28 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[10px] text-white/45 animate-pulse">
                Loading photos…
              </div>
            )}
          </div>
        </section>

        {/* RIGHT (5 cols): Complete, Balanced Museum-Grade Species Dossier */}
        <section className="flex min-w-0 flex-col gap-2.5 rounded-2xl border border-white/12 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-3.5 backdrop-blur-xl lg:col-span-5 lg:min-h-0 lg:overflow-y-auto">
          <div className="flex shrink-0 items-start justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="min-w-0">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.22em]"
                style={{ color: category.accent }}
              >
                {category.name}
                {species.subGroup ? ` · ${species.subGroup}` : ""}
              </p>
              <h1 className="font-display text-2xl font-bold leading-tight text-white">
                {tr.name}
              </h1>
              <p className="italic text-xs text-white/60">{species.scientificName}</p>
            </div>
            <span
              className="shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
              style={{
                color: status.color,
                backgroundColor: status.bg,
                borderColor: `${status.color}55`,
              }}
            >
              {tr.statusLabel}
            </span>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-2">
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-950/25 p-2.5">
              <p className="text-[9px] font-semibold uppercase tracking-widest text-emerald-300/80">
                {tr.labels.dietType}
              </p>
              <p className="mt-0.5 truncate text-xs font-bold text-white">
                {tr.diet}
              </p>
            </div>
            <div className="rounded-xl border border-sky-400/20 bg-sky-950/25 p-2.5">
              <p className="text-[9px] font-semibold uppercase tracking-widest text-sky-300/80">
                {tr.labels.lifespan}
              </p>
              <p className="mt-0.5 truncate text-xs font-bold text-white">
                {tr.lifespan}
              </p>
            </div>
            <div className="rounded-xl border border-amber-400/20 bg-amber-950/25 p-2.5">
              <p className="text-[9px] font-semibold uppercase tracking-widest text-amber-300/80">
                {tr.labels.sizeMass}
              </p>
              <p className="mt-0.5 truncate text-xs font-bold text-white">
                {tr.size}
              </p>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-white/10 bg-black/30 p-3">
            <p className="text-xs leading-relaxed text-white/88">{tr.summary}</p>
          </div>

          <div className="shrink-0 rounded-xl border border-emerald-400/20 bg-emerald-950/20 p-3">
            <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-300">
              <Utensils className="h-3.5 w-3.5" />
              {tr.labels.whatItEats}
            </div>
            <p className="text-xs leading-relaxed text-white/85">{tr.whatItEats}</p>
          </div>

          <div className="grid shrink-0 grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-black/30 p-3">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-300">
                <MapPin className="h-3.5 w-3.5" />
                {tr.labels.naturalHabitat}
              </div>
              <p className="text-[11px] leading-relaxed text-white/80">
                {tr.habitat}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/30 p-3">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-sky-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                {tr.labels.taxonomy}
              </div>
              <div className="space-y-0.5 text-[11px] text-white/80">
                <p>
                  <span className="text-white/45">Kingdom:</span>{" "}
                  {species.taxonomy.kingdom}
                </p>
                <p>
                  <span className="text-white/45">Class:</span>{" "}
                  {species.taxonomy.classOrGroup}
                </p>
                {species.taxonomy.family && (
                  <p>
                    <span className="text-white/45">Family:</span>{" "}
                    {species.taxonomy.family}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-white/10 bg-black/30 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-rose-300">
              <HeartPulse className="h-3.5 w-3.5" />
              {tr.labels.lifecycleStages}
            </div>
            <div className="space-y-1.5">
              {tr.lifecycle.map((step, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span
                    className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-slate-950"
                    style={{ backgroundColor: category.accent }}
                  >
                    {i + 1}
                  </span>
                  <p className="text-[11px] leading-snug text-white/85">{step}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="shrink-0 rounded-xl border border-amber-400/20 bg-amber-950/15 p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              {tr.labels.extraordinaryFacts}
            </div>
            <ul className="space-y-1.5">
              {tr.facts.map((fact, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-[11px] leading-snug text-white/85"
                >
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      {/* Bottom Previous / Next Species Bar (Easy Skip & Browse) */}
      {(onPrevSpecies || onNextSpecies) && (
        <footer className="sticky bottom-0 z-20 flex shrink-0 items-center justify-between gap-3 border-t border-white/12 bg-black/80 px-3 py-2.5 backdrop-blur-xl sm:relative sm:bg-black/55 sm:px-6">
          <button
            onClick={onPrevSpecies}
            disabled={!onPrevSpecies}
            aria-label="Previous species"
            className="group flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:border-white/40 hover:bg-white/18 disabled:opacity-35 cursor-pointer sm:flex-none sm:px-6 sm:text-sm"
          >
            <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Previous Species</span>
          </button>

          <span className="hidden text-[11px] uppercase tracking-[0.12em] text-white/45 xl:inline">
            Space/K: Play · J/L/←/→: ±10s · ↑/↓: Vol · M: Mute · F: Full · 3×←/→: Next Species
          </span>

          <button
            onClick={onNextSpecies}
            disabled={!onNextSpecies}
            aria-label="Next species"
            className="group flex flex-1 items-center justify-center gap-2 rounded-full border border-amber-300/60 bg-gradient-to-r from-amber-400 to-emerald-300 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-[0_0_24px_rgba(251,191,36,0.3)] transition hover:brightness-105 disabled:opacity-35 cursor-pointer sm:flex-none sm:px-7 sm:text-sm"
          >
            <span>{startWithPhotoPreview ? "Next Surprise" : "Next Species"}</span>
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </footer>
      )}
    </motion.div>
  );
}
