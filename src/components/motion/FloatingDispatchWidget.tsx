"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BotMessageSquare,
  MessageSquare,
  PhoneCall,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { useLocale } from "@/lib/i18n";
import type { SiteSettingDTO } from "@/lib/types";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  inScope?: boolean;
}

const EXECUTIVE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Renders simple **bold** and line-breaks safely without dangerouslySetInnerHTML (XSS-safe). */
function FormattedMessageText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((line, lineIdx) => {
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={lineIdx} className="leading-relaxed">
            {parts.map((part, idx) =>
              part.startsWith("**") && part.endsWith("**") ? (
                <strong key={idx} className="font-bold text-[#0B2C5F]">
                  {part.slice(2, -2)}
                </strong>
              ) : (
                <React.Fragment key={idx}>{part}</React.Fragment>
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

export function FloatingDispatchWidget({ settings }: { settings: SiteSettingDTO }) {
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const [showProactiveGreeting, setShowProactiveGreeting] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Show a welcoming proactive prompt once the visitor begins scrolling past the hero CTA
  // so it never overlaps the hero action buttons on initial page entry
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem("ndu_ai_greet_dismissed") === "1") {
        return;
      }
    } catch {
      // Ignore storage access restrictions
    }

    let timer: number | undefined;

    const triggerGreeting = () => {
      if (timer !== undefined) return;
      timer = window.setTimeout(() => {
        setShowProactiveGreeting(true);
      }, 900);
    };

    const onScroll = () => {
      if (window.scrollY > 180) {
        triggerGreeting();
        window.removeEventListener("scroll", onScroll);
      }
    };

    if (window.scrollY > 180) {
      triggerGreeting();
    } else {
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  function dismissGreeting() {
    setShowProactiveGreeting(false);
    try {
      window.sessionStorage.setItem("ndu_ai_greet_dismissed", "1");
    } catch {
      // Ignore storage errors
    }
  }

  function openAssistant() {
    dismissGreeting();
    setOpen(true);
  }

  const initialGreeting =
    locale === "id"
      ? `Halo! Saya **Neo Assistance AI**, Asisten Virtual resmi **${settings.companyName}**. Tanyakan apa saja tentang layanan survei maritim, pelabuhan, verifikasi sertifikat, lowongan kerja, atau kontak kami.`
      : `Hello! I'm **Neo Assistance AI**, the official Virtual Assistant for **${settings.companyName}**. Ask me anything about our marine survey services, port coverage, certificate verification, careers, or official contacts.`;

  const defaultSuggestions =
    locale === "id"
      ? [
          "Apa saja layanan perusahaan ini?",
          "Cakupan pelabuhan Indonesia?",
          "Lowongan kerja yang buka?",
          "Cek sertifikat NDU-2026-DS-0842",
        ]
      : [
          "What services do you offer?",
          "Indonesian port coverage?",
          "Current job openings?",
          "Verify NDU-2026-DS-0842",
        ];

  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "assistant", text: initialGreeting, inScope: true },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(defaultSuggestions);
  const scrollRef = useRef<HTMLDivElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0]?.id === "welcome") {
        return [{ id: "welcome", role: "assistant", text: initialGreeting, inScope: true }];
      }
      return prev;
    });
    setSuggestions(defaultSuggestions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  async function sendQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg].slice(-6).map((m) => ({
      role: m.role,
      text: m.text.length > 1000 ? `${m.text.slice(0, 997)}...` : m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory.slice(0, -1),
        }),
      });
      const data = (await res.json()) as {
        answer?: string;
        inScope?: boolean;
        suggestions?: string[];
        error?: string;
      };

      const replyText =
        res.ok && data.answer
          ? data.answer
          : data.error ||
            (locale === "id"
              ? "Maaf, terjadi kendala saat memproses pertanyaan Anda."
              : "Sorry, an error occurred while processing your question.");

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: replyText,
          inScope: data.inScope ?? true,
        },
      ]);

      if (data.suggestions && data.suggestions.length > 0) {
        setSuggestions(data.suggestions);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text:
            locale === "id"
              ? "Koneksi terganggu. Silakan coba lagi atau hubungi WhatsApp 24 Jam kami."
              : "Connection interrupted. Please retry or contact our 24/7 WhatsApp.",
          inScope: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await sendQuestion(input);
  }

  const whatsappDigits = settings.whatsappPrimary.replace(/[^0-9]/g, "");

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3.5 sm:bottom-7 sm:right-7">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Neo Assistance AI"
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ duration: 0.42, ease: EXECUTIVE_EASE }}
            className="flex h-[510px] max-h-[78vh] w-[calc(100vw-2.5rem)] max-w-[390px] flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_28px_72px_-20px_rgba(11,44,95,0.34)]"
          >
            {/* Header */}
            <div className="ndu-gradient-primary relative px-5 py-4 text-white">
              <div className="grain-overlay pointer-events-none absolute inset-0" />
              <div className="relative flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded-xl bg-white/95 px-1.5 shadow-sm ring-1 ring-white/40">
                    <img
                      src="/images/brand/logo-mark.webp"
                      alt="NEO"
                      className="h-4 w-auto object-contain"
                    />
                  </div>
                  <div className="leading-tight">
                    <p className="text-sm font-extrabold tracking-tight text-white">
                      Neo Assistance AI
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] text-blue-100">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                      {locale === "id"
                        ? "Khusus Informasi PT. Neo Dinamika Usaha"
                        : "Official PT. Neo Dinamika Usaha Guide"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Neo Assistance AI"
                  className="rounded-full bg-white/10 p-1.5 text-white transition hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages Container (data-lenis-prevent ensures native scroll inside chat) */}
            <div
              ref={scrollRef}
              role="log"
              aria-live="polite"
              aria-label="Neo Assistance AI Conversation"
              data-lenis-prevent
              className="flex-1 space-y-3.5 overflow-y-auto bg-[#F8FAFD] px-4 py-4 text-xs"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                      msg.role === "user"
                        ? "ndu-gradient-primary rounded-br-md text-white"
                        : msg.inScope === false
                        ? "rounded-bl-md border border-amber-200 bg-amber-50/90 text-amber-950"
                        : "rounded-bl-md border border-slate-200/80 bg-white text-slate-700"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <p className="leading-relaxed">{msg.text}</p>
                    ) : (
                      <FormattedMessageText text={msg.text} />
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-2.5 text-slate-400">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0D62B2]" />
                    <span
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#22A7E0]"
                      style={{ animationDelay: "120ms" }}
                    />
                    <span
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0B2C5F]"
                      style={{ animationDelay: "240ms" }}
                    />
                  </div>
                </div>
              )}

              {/* Quick Suggestion Chips */}
              {!loading && suggestions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {suggestions.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => sendQuestion(chip)}
                      className="rounded-full border border-[#0D62B2]/25 bg-white px-3 py-1 text-[11px] font-semibold text-[#0B2C5F] transition hover:border-[#0D62B2] hover:bg-[#EBF3FA]"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Scope Guard & 24/7 Direct Shortcuts Strip */}
            <div className="flex items-center justify-between border-t border-slate-100 bg-white px-4 py-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1 font-medium text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0D62B2]" />
                {locale === "id" ? "Terkunci konteks NDU" : "Scoped to NDU only"}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="WhatsApp 24/7 Dispatch"
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700 transition hover:bg-emerald-100"
                >
                  <MessageSquare className="h-3 w-3" />
                  WA 24/7
                </a>
                <a
                  href={`tel:${settings.officePhone.replace(/[^0-9+]/g, "")}`}
                  title="Call Head Office"
                  className="inline-flex items-center gap-1 rounded-full bg-[#EBF3FA] px-2.5 py-1 font-bold text-[#0B2C5F] transition hover:bg-[#DCEBFA]"
                >
                  <PhoneCall className="h-3 w-3" />
                  Call
                </a>
              </div>
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-slate-200/80 bg-white px-3.5 py-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                aria-label={
                  locale === "id"
                    ? "Tulis pertanyaan untuk Neo Assistance AI"
                    : "Write a message to Neo Assistance AI"
                }
                placeholder={
                  locale === "id"
                    ? "Tanya tentang PT. Neo Dinamika Usaha..."
                    : "Ask about PT. Neo Dinamika Usaha..."
                }
                className="flex-1 rounded-full border border-slate-200 bg-[#F8FAFC] px-4 py-2 text-xs text-[#0B1F3A] placeholder-slate-400 focus:border-[#0D62B2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D62B2]/25"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="ndu-gradient-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Proactive Welcome Greeting Bubble when Visitor Enters Site */}
      <AnimatePresence>
        {!open && showProactiveGreeting && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ duration: 0.55, ease: EXECUTIVE_EASE }}
            className="floating-glass-nav relative max-w-[270px] rounded-2xl rounded-br-sm px-4 py-3 text-left sm:max-w-[295px]"
          >
            <button
              type="button"
              onClick={dismissGreeting}
              aria-label="Dismiss greeting"
              className="absolute right-2 top-2 rounded-full p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-[#0B2C5F]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={openAssistant}
              className="block pr-5 text-left"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0D62B2]">
                Neo Assistance AI
              </p>
              <p className="mt-1 text-xs font-semibold leading-relaxed text-[#0B2C5F]">
                {locale === "id"
                  ? "Halo! Neo Assistance AI siap membantu informasi seputar PT. Neo Dinamika Usaha."
                  : "Hi! Neo Assistance AI is ready to help with PT. Neo Dinamika Usaha information."}
              </p>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pure Icon-Only Floating Action Button (Minimalist Executive Orb) */}
      <div className="group relative flex items-center">
        {!open && !showProactiveGreeting && (
          <span className="pointer-events-none mr-3 hidden translate-x-2 rounded-full border border-slate-200/90 bg-white/95 px-3 py-1.5 text-xs font-bold text-[#0B2C5F] opacity-0 shadow-lg shadow-[#0B2C5F]/10 backdrop-blur-md transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 sm:inline-block">
            Neo Assistance AI
          </span>
        )}
        <div className="relative h-14 w-14">
          <motion.button
            ref={triggerBtnRef}
            type="button"
            onClick={() => {
              dismissGreeting();
              setOpen((prev) => !prev);
            }}
            aria-expanded={open}
            aria-label={open ? "Close Neo Assistance AI" : "Open Neo Assistance AI"}
            whileHover={{ scale: 1.07, y: -2 }}
            whileTap={{ scale: 0.94 }}
            transition={{ duration: 0.35, ease: EXECUTIVE_EASE }}
            className="ndu-gradient-primary btn-light-sweep relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-[0_14px_34px_-8px_rgba(11,44,95,0.48),0_4px_12px_-4px_rgba(13,98,178,0.35)] ring-2 ring-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22A7E0] focus-visible:ring-offset-2"
          >
            <AnimatePresence mode="wait" initial={false}>
              {open ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <X className="h-6 w-6" />
                </motion.span>
              ) : (
                <motion.span
                  key="bot"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <BotMessageSquare className="h-6 w-6" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Crisp Online Status Indicator layered cleanly ABOVE button (outside overflow-hidden) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-0.5 -top-0.5 z-20 flex h-3.5 w-3.5"
          >
            <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500 shadow-sm" />
          </span>
        </div>
      </div>
    </div>
  );
}
