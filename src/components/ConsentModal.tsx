"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { ConsentState, LanguageCode } from "@/lib/types";
import { CONSENT_VERSION } from "@/lib/types";
import type { Dict } from "@/lib/i18n";
import { NON_ADVOCATE_DISCLAIMER } from "@/lib/statutes";

interface Props {
  open: boolean;
  dict: Dict;
  language: LanguageCode;
  onAccept: (consent: ConsentState) => void;
  onClose?: () => void;
}

function Switch({
  checked,
  onChange,
  label,
  description,
  id,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description: string;
  id: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border hairline bg-white/[0.02] p-3.5">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={`${id}-desc`}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors ${
          checked
            ? "border-saffron/70 bg-saffron/80"
            : "border-white/25 bg-white/10"
        }`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-0.5 h-4 w-4 rounded-full transition-all ${
            checked ? "left-[22px] bg-obsidian" : "left-0.5 bg-ash-dim"
          }`}
        />
        <span className="sr-only">{label}</span>
      </button>
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-sm font-medium text-ash">
          {label}
        </label>
        <p id={`${id}-desc`} className="mt-1 text-xs leading-relaxed text-ash-dim">
          {description}
        </p>
      </div>
    </div>
  );
}

export function ConsentModal({ open, dict, language, onAccept, onClose }: Props) {
  const [transcription, setTranscription] = useState(false);
  const [mapping, setMapping] = useState(false);
  const [storage, setStorage] = useState(false);
  const [showFullNote, setShowFullNote] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => {
      dialogRef.current?.querySelector<HTMLElement>("[role='switch']")?.focus();
    }, 60);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && onClose) onClose();
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        "button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
      );
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const accept = () => {
    onAccept({
      version: CONSENT_VERSION,
      grantedAt: new Date().toISOString(),
      purposes: { transcription, statutoryMapping: mapping, localDraftStorage: storage },
      language,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-obsidian/80 p-3 backdrop-blur-md sm:items-center sm:p-6"
      role="presentation"
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="consent-title"
        aria-describedby="consent-intro"
        className="glass-strong relative my-auto w-full max-w-xl p-5 sm:p-7"
        initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center gap-2">
          <span className="chip chip-live">DPDP · 2023</span>
          <span className="chip">v{CONSENT_VERSION}</span>
        </div>

        <h2 id="consent-title" className="mt-4 text-2xl text-gold-soft sm:text-3xl">
          {dict.consentTitle}
        </h2>
        <p id="consent-intro" className="mt-2 text-sm leading-relaxed text-ash-dim">
          {dict.consentIntro}
        </p>

        <div className="mt-5 space-y-2.5">
          <Switch
            id="consent-transcription"
            checked={transcription}
            onChange={setTranscription}
            label={dict.consentTranscription}
            description={dict.consentTranscriptionWhy}
          />
          <Switch
            id="consent-mapping"
            checked={mapping}
            onChange={setMapping}
            label={dict.consentMapping}
            description={dict.consentMappingWhy}
          />
          <Switch
            id="consent-storage"
            checked={storage}
            onChange={setStorage}
            label={dict.consentStorage}
            description={dict.consentStorageWhy}
          />
        </div>

        <p className="mt-3 rounded-xl border border-saffron/25 bg-saffron/[0.06] p-3 text-xs leading-relaxed text-ash-dim">
          <strong className="text-saffron-300">What we never do:</strong> we do not
          record or store audio, do not run analytics or advertising trackers, and do
          not sell or share your grievance. Your browser&apos;s speech engine may
          process audio with the browser vendor (Chromium, for example, uses
          Google&apos;s speech service) — NyayaMitra never receives that audio. Type
          instead if you prefer no microphone use at all.
        </p>

        <button
          type="button"
          onClick={() => setShowFullNote((value) => !value)}
          aria-expanded={showFullNote}
          className="btn-quiet mt-2 px-0 text-saffron-300"
        >
          {dict.consentDoc}
          <span aria-hidden="true">{showFullNote ? "−" : "+"}</span>
        </button>

        {showFullNote ? (
          <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border hairline bg-obsidian-900/70 p-3.5 text-xs leading-relaxed text-ash-dim">
            <p className="mb-2">
              <strong className="text-ash">Purpose limitation (DPDP Act 2023, s. 6).</strong>{" "}
              Transcription is used only to convert speech to editable text on your
              device. Statutory mapping is used only to select provisions of the
              Consumer Protection Act, 2019 and to draft your notice. Local storage is
              used only to keep your draft available if you close the tab. Each purpose
              is optional and separately switchable.
            </p>
            <p className="mb-2">
              <strong className="text-ash">Erasure (s. 12).</strong> &quot;{dict.purge}&quot;
              deletes every NyayaMitra key in this browser and clears its caches. There
              is no server-side case record to delete because none is created.
            </p>
            <p className="mb-2">
              <strong className="text-ash">Grievance redressal (s. 13).</strong> Write to
              the grievance officer named in the deployment&apos;s environment
              configuration (GRIEVANCE_OFFICER_EMAIL). You may escalate to the Data
              Protection Board of India.
            </p>
            <p>
              <strong className="text-ash">No legal advice.</strong>{" "}
              {NON_ADVOCATE_DISCLAIMER}
            </p>
          </div>
        ) : null}

        <div className="mt-5 flex flex-col gap-2 sm:flex-row-reverse sm:items-center">
          <button
            type="button"
            onClick={accept}
            disabled={!mapping}
            className="btn-primary w-full sm:w-auto"
          >
            {dict.consentAccept}
          </button>
          {onClose ? (
            <button type="button" onClick={onClose} className="btn-ghost w-full sm:w-auto">
              Close
            </button>
          ) : null}
          <p className="text-center text-[11px] text-ash-dim sm:mr-auto sm:text-left">
            {mapping
              ? "You can withdraw consent at any time by erasing your data."
              : "Select at least the statutory mapping purpose to continue."}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
