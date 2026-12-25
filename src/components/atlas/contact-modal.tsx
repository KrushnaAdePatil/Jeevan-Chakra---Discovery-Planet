"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Mail, Phone, X } from "lucide-react";

interface ContactModalProps {
  onClose: () => void;
}

const OWNER_EMAIL = "krushnaade941@gmail.com";
const OWNER_PHONE = "9699978771";

export default function ContactModal({ onClose }: ContactModalProps) {
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);

  const handleCopy = async (value: string, field: "email" | "phone") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // ignore clipboard errors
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
        className="relative flex w-full max-w-md flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#081016] text-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-sky-400/35 bg-sky-500/15">
              <Mail className="h-4 w-4 text-sky-300" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold">Contact</h2>
              <p className="text-[11px] text-white/55">
                Get in touch directly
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

        {/* Contact Details */}
        <div className="flex flex-col gap-3 p-5">
          {/* Email */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] p-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-400/30 bg-sky-500/15">
                <Mail className="h-4 w-4 text-sky-300" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/50">
                  Email
                </p>
                <a
                  href={`mailto:${OWNER_EMAIL}`}
                  className="block truncate text-sm font-semibold text-white hover:text-sky-300"
                >
                  {OWNER_EMAIL}
                </a>
              </div>
            </div>
            <button
              onClick={() => handleCopy(OWNER_EMAIL, "email")}
              aria-label="Copy email"
              className="flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-[11px] font-medium text-white/85 hover:bg-white/15 cursor-pointer"
            >
              {copiedField === "email" ? (
                <Check className="h-3.5 w-3.5 text-emerald-300" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedField === "email" ? "Copied" : "Copy"}</span>
            </button>
          </div>

          {/* Phone */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] p-3.5">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/15">
                <Phone className="h-4 w-4 text-emerald-300" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-white/50">
                  Contact No
                </p>
                <a
                  href={`tel:${OWNER_PHONE}`}
                  className="block truncate text-sm font-semibold text-white hover:text-emerald-300"
                >
                  {OWNER_PHONE}
                </a>
              </div>
            </div>
            <button
              onClick={() => handleCopy(OWNER_PHONE, "phone")}
              aria-label="Copy contact number"
              className="flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-[11px] font-medium text-white/85 hover:bg-white/15 cursor-pointer"
            >
              {copiedField === "phone" ? (
                <Check className="h-3.5 w-3.5 text-emerald-300" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedField === "phone" ? "Copied" : "Copy"}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
