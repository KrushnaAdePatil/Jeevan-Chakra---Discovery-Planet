"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, CheckCircle2, Copy, Mail, Send, X } from "lucide-react";

interface ContactModalProps {
  onClose: () => void;
}

const OWNER_EMAIL = "krushnaade941@gmail.com";
const TOPICS = [
  "Suggest a Species",
  "Feedback",
  "Report an Issue",
  "Collaboration",
  "Other",
];

export default function ContactModal({ onClose }: ContactModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const mailtoUrl = `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(
    `[Jeevan Chakra · ${topic}] Message from ${name || "Visitor"}`
  )}&body=${encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`
  )}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OWNER_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, message }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        setSent(true);
      } else {
        setError(data?.error || "Could not send message right now.");
      }
    } catch {
      setError("Network error while sending. Please try Direct Email below.");
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl"
    >
      <motion.div
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        className="relative flex w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#081016] text-white shadow-2xl max-h-[92dvh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-sky-400/35 bg-sky-500/15">
              <Mail className="h-4 w-4 text-sky-300" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold">Contact Us</h2>
              <p className="text-[11px] text-white/55">
                Direct message to {OWNER_EMAIL}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close contact dialog"
            className="rounded-full border border-white/15 bg-white/8 p-1.5 text-white/75 hover:bg-white/20 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {sent ? (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15">
              <CheckCircle2 className="h-8 w-8 text-emerald-300" />
            </div>
            <h3 className="mt-4 font-display text-xl font-bold">
              Message Sent!
            </h3>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-white/65">
              Thank you, <span className="font-semibold text-white">{name}</span>. Your message has been delivered to{" "}
              <span className="text-sky-300">{OWNER_EMAIL}</span>.
            </p>
            <button
              onClick={onClose}
              className="mt-6 rounded-full bg-amber-400 px-6 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300 cursor-pointer"
            >
              Back to Jeevan Chakra
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-white/65">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav"
                  className="w-full rounded-xl border border-white/15 bg-white/6 px-3.5 py-2 text-xs text-white placeholder-white/40 outline-none focus:border-amber-400/70"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-white/65">
                  Your Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/15 bg-white/6 px-3.5 py-2 text-xs text-white placeholder-white/40 outline-none focus:border-amber-400/70"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-white/65">
                Topic
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-900 px-3.5 py-2 text-xs text-white outline-none focus:border-amber-400/70 cursor-pointer"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t} className="bg-slate-900 text-white">
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-white/65">
                Message
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Suggest a species, share feedback, or say hello…"
                className="w-full resize-none rounded-xl border border-white/15 bg-white/6 px-3.5 py-2 text-xs text-white placeholder-white/40 outline-none focus:border-amber-400/70"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-emerald-300 px-6 py-2.5 text-xs font-bold text-slate-950 shadow-lg transition hover:brightness-105 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{sending ? "Sending…" : "Send Message"}</span>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-white/55">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-white/80 hover:bg-white/12 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-300" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                <span>{copied ? "Copied!" : `Copy ${OWNER_EMAIL}`}</span>
              </button>
              <a
                href={mailtoUrl}
                className="text-sky-300 underline-offset-4 hover:underline"
              >
                Open in Email App →
              </a>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}
