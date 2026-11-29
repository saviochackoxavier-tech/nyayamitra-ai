"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ConsentState, GrievanceCategory, LanguageCode } from "@/lib/types";
import { LANGUAGES } from "@/lib/types";
import { CATEGORY_LABELS, mappingForCategory } from "@/lib/statutes";
import type { Dict } from "@/lib/i18n";
import {
  createRecogniser,
  describeSpeechError,
  speechSupported,
  type SpeechRecognitionLike,
} from "@/lib/voice";
import { sanitizeText, sanitizeUserTyping } from "@/lib/text";

interface Props {
  dict: Dict;
  language: LanguageCode;
  onLanguageChange: (language: LanguageCode) => void;
  transcript: string;
  onTranscriptChange: (text: string) => void;
  consent: ConsentState | null;
  onRequestConsent: () => void;
  category: GrievanceCategory | "auto";
  onCategoryChange: (category: GrievanceCategory | "auto") => void;
  matchedTerms: string[];
  onMap: () => void;
}

type Status = "idle" | "listening" | "error";

const WAVE_BARS = [0.35, 0.62, 0.95, 0.55, 0.8, 0.4, 0.7];

export function VoiceOrb({
  dict,
  language,
  onLanguageChange,
  transcript,
  onTranscriptChange,
  consent,
  onRequestConsent,
  category,
  onCategoryChange,
  matchedTerms,
  onMap,
}: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [interim, setInterim] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [supported, setSupported] = useState<boolean | null>(null);
  const recogniserRef = useRef<SpeechRecognitionLike | null>(null);
  const transcriptRef = useRef(transcript);
  const reduceMotion = useReducedMotion();

  const activeLanguage =
    LANGUAGES.find((entry) => entry.code === language) ?? LANGUAGES[0]!;

  useEffect(() => {
    setSupported(speechSupported());
  }, []);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    return () => {
      // Hard stop on unmount: no recogniser survives a route change.
      recogniserRef.current?.abort();
      recogniserRef.current = null;
    };
  }, []);

  const stop = useCallback(() => {
    recogniserRef.current?.stop();
    setInterim("");
  }, []);

  const start = useCallback(() => {
    if (!consent?.purposes.transcription) {
      onRequestConsent();
      return;
    }
    const recogniser = createRecogniser(activeLanguage.speechLocale);
    if (!recogniser) {
      setSupported(false);
      setStatus("error");
      setNotice(dict.orbUnsupported);
      return;
    }

    recogniserRef.current = recogniser;
    let pendingFinal = "";

    recogniser.onstart = () => {
      setStatus("listening");
      setNotice(null);
    };

    recogniser.onresult = (event) => {
      let interimText = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const alternative = result?.[0];
        if (!alternative) continue;
        if (result.isFinal) pendingFinal += ` ${alternative.transcript}`;
        else interimText += alternative.transcript;
      }
      setInterim(interimText);
      if (pendingFinal.trim()) {
        const merged = sanitizeText(
          `${transcriptRef.current} ${pendingFinal}`.replace(/\s+/g, " ").trim(),
          8000,
        );
        transcriptRef.current = merged;
        onTranscriptChange(merged);
        pendingFinal = "";
      }
    };

    recogniser.onerror = (event) => {
      const message = describeSpeechError(event.error);
      if (event.error === "aborted") return;
      if (message) {
        setNotice(message);
        if (event.error !== "no-speech") setStatus("error");
      }
    };

    recogniser.onend = () => {
      setStatus("idle");
      setInterim("");
      recogniserRef.current = null;
    };

    try {
      recogniser.start();
      setStatus("listening");
      setNotice(null);
    } catch {
      setStatus("error");
      setNotice(dict.orbUnsupported);
      recogniserRef.current = null;
    }
  }, [activeLanguage.speechLocale, consent, dict, onRequestConsent, onTranscriptChange]);

  const listening = status === "listening";
  const hasTranscript = transcript.trim().length >= 20;

  return (
    <section
      aria-labelledby="voice-heading"
      className="glass relative overflow-hidden p-4 sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 0%, rgba(255,179,71,0.5), transparent 55%)",
        }}
      />

      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">01 · {dict.voiceTitle}</p>
          <h2 id="voice-heading" className="mt-2 text-xl text-ash sm:text-2xl">
            {dict.heroTitle}
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ash-dim">
            {dict.voiceBody}
          </p>
        </div>
        <span className="chip chip-live">0 KB audio stored</span>
      </div>

      <div className="relative mt-4 flex flex-col items-center">
        <div className="relative flex h-[228px] w-[228px] items-center justify-center sm:h-[286px] sm:w-[286px]">
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 rounded-full orb-halo"
            animate={
              reduceMotion
                ? undefined
                : listening
                  ? { scale: [1, 1.12, 1], opacity: [0.75, 1, 0.75] }
                  : { scale: [1, 1.04, 1], opacity: [0.55, 0.75, 0.55] }
            }
            transition={{
              duration: listening ? 2.2 : 5.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          <motion.div
            aria-hidden="true"
            className="absolute inset-3 rounded-full border border-saffron/30"
            animate={
              reduceMotion || !listening ? undefined : { rotate: 360 }
            }
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
            style={{
              background:
                "conic-gradient(from 0deg, rgba(255,179,71,0.0), rgba(255,179,71,0.35), rgba(255,179,71,0.0) 40%)",
              maskImage: "radial-gradient(circle, transparent 62%, black 63%)",
              WebkitMaskImage: "radial-gradient(circle, transparent 62%, black 63%)",
            }}
          />

          <button
            type="button"
            onClick={listening ? stop : start}
            aria-pressed={listening}
            aria-describedby="voice-status"
            aria-label={listening ? dict.ctaStop : dict.ctaSpeak}
            className="group relative z-10 flex h-[178px] w-[178px] items-center justify-center rounded-full border border-gold/50 transition-transform duration-300 hover:scale-[1.02] active:scale-[0.99] sm:h-[224px] sm:w-[224px]"
            style={{
              background:
                "radial-gradient(circle at 34% 28%, #ffe9c2 0%, #fcd34d 22%, #f59e0b 44%, #b06f16 66%, #1e2a45 88%, #0f172a 100%)",
              boxShadow:
                "0 0 0 1px rgba(255,255,255,0.16) inset, 0 30px 80px -30px rgba(255,179,71,0.75), 0 0 120px -40px rgba(255,179,71,0.6)",
            }}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full opacity-70"
              style={{
                background:
                  "radial-gradient(circle at 30% 22%, rgba(255,255,255,0.55), transparent 42%)",
              }}
            />

            {listening ? (
              <span className="relative flex h-14 items-end gap-1.5" aria-hidden="true">
                {WAVE_BARS.map((height, index) => (
                  <motion.span
                    key={index}
                    className="w-1.5 rounded-full bg-obsidian/80"
                    animate={
                      reduceMotion
                        ? { height: 26 }
                        : { height: [12 + height * 16, 12 + height * 46, 12 + height * 16] }
                    }
                    transition={{
                      duration: 0.9 + index * 0.08,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </span>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 48 48"
                className="relative h-16 w-16 text-obsidian/85"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <rect x="17" y="8" width="14" height="22" rx="7" />
                <path d="M12 24a12 12 0 0 0 24 0" />
                <path d="M24 36v5" />
                <path d="M18 41h12" />
              </svg>
            )}
          </button>
        </div>

        <p
          id="voice-status"
          role="status"
          aria-live="polite"
          className="mt-1 min-h-[24px] text-center text-sm text-ash-dim"
        >
          {listening ? dict.orbListening : (notice ?? (supported === false ? dict.orbUnsupported : dict.orbIdle))}
        </p>

        <div className="mt-3 flex w-full flex-col items-center gap-2">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={listening ? stop : start}
              className={listening ? "btn-ghost" : "btn-primary"}
            >
              {listening ? (
                <>
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-ash" />
                  {dict.ctaStop}
                </>
              ) : (
                <>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="currentColor"
                  >
                    <path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 1 0-7 0v5A3.5 3.5 0 0 0 12 15Z" />
                    <path d="M5 11.5a1 1 0 1 1 2 0 5 5 0 0 0 10 0 1 1 0 1 1 2 0 7 7 0 0 1-6 6.93V21h2a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2h2v-2.57A7 7 0 0 1 5 11.5Z" />
                  </svg>
                  {dict.ctaSpeak}
                </>
              )}
            </button>
          </div>
          {interim ? (
            <p
              aria-live="polite"
              className="max-w-md text-center text-sm italic text-gold-soft/80"
            >
              {interim}
            </p>
          ) : null}
        </div>

        <fieldset className="mt-5 w-full">
          <legend className="sr-only">{dict.languageLabel}</legend>
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {LANGUAGES.map((entry) => {
              const selected = entry.code === language;
              return (
                <button
                  key={entry.code}
                  type="button"
                  lang={entry.code}
                  aria-pressed={selected}
                  onClick={() => {
                    if (listening) stop();
                    onLanguageChange(entry.code);
                  }}
                  className={`rounded-full border px-3 py-2 text-xs transition ${
                    selected
                      ? "border-saffron/70 bg-saffron/15 text-gold-soft"
                      : "border-white/10 bg-white/[0.02] text-ash-dim hover:border-saffron/40 hover:text-ash"
                  }`}
                  style={{ minHeight: 40 }}
                >
                  {entry.native}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="relative mt-5">
        <div className="flex items-end justify-between gap-3">
          <label htmlFor="grievance-transcript" className="field-label">
            {dict.transcriptLabel}
          </label>
          <span className="mb-1.5 font-mono text-[11px] text-ash-dim">
            {transcript.trim().length}/8000
          </span>
        </div>
        <textarea
          id="grievance-transcript"
          value={transcript}
          onChange={(event) =>
            onTranscriptChange(sanitizeUserTyping(event.target.value, 8000))
          }
          rows={5}
          maxLength={8000}
          placeholder={dict.transcriptPlaceholder}
          className="field resize-y leading-relaxed"
          aria-describedby="transcript-help"
        />
        <p id="transcript-help" className="mt-1.5 text-xs text-ash-dim">
          Works offline. Nothing is sent to a server until you choose to export.
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <label htmlFor="grievance-category" className="field-label">
              Statutory category
            </label>
            <select
              id="grievance-category"
              value={category}
              onChange={(event) =>
                onCategoryChange(event.target.value as GrievanceCategory | "auto")
              }
              className="field appearance-none pr-9"
            >
              <option value="auto">Auto-detect from my words</option>
              {(Object.keys(CATEGORY_LABELS) as GrievanceCategory[]).map((key) => (
                <option key={key} value={key}>
                  {mappingForCategory(key).label}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={onMap}
            disabled={!hasTranscript}
            className="btn-primary w-full sm:w-auto"
          >
            {dict.mapLabel}
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 10h11M11 5l5 5-5 5" />
            </svg>
          </button>
        </div>

        <AnimatePresence>
          {matchedTerms.length > 0 ? (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] uppercase tracking-[0.14em] text-ash-dim">
                  Detected
                </span>
                {matchedTerms.map((term) => (
                  <span key={term} className="chip">
                    {term}
                  </span>
                ))}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}
