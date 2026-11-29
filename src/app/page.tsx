"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ConfigNotice } from "@/components/ConfigNotice";
import { ConsentModal } from "@/components/ConsentModal";
import { VoiceOrb } from "@/components/VoiceOrb";
import { EvidenceUploader } from "@/components/EvidenceUploader";
import { GrievanceCard } from "@/components/GrievanceCard";
import { QuickChips, type QuickChipSelection } from "@/components/QuickChips";
import { CountdownTracker } from "@/components/CountdownTracker";
import { t } from "@/lib/i18n";
import type {
  CaseDetails,
  ConsentState,
  EvidenceItem,
  GrievanceCategory,
  LanguageCode,
} from "@/lib/types";
import { LANGUAGES } from "@/lib/types";
import {
  classifyGrievance,
  limitationDeadline,
  NON_ADVOCATE_DISCLAIMER,
  STATUTE_SNAPSHOT,
} from "@/lib/statutes";
import { generateNotice } from "@/lib/notice";
import { isKeyless } from "@/lib/config";
import { computeManifestDigest } from "@/lib/hash";
import { formatLongDate, parseAmount } from "@/lib/text";
import {
  STORAGE_KEYS,
  loadConsent,
  loadDraft,
  loadEvidenceIndex,
  readJSON,
  saveConsent,
  saveDraft,
  saveEvidenceIndex,
  wipeLocalData,
  writeJSON,
} from "@/lib/privacy";

const EMPTY_DETAILS: CaseDetails = {
  claimantName: "",
  claimantAddress: "",
  claimantPhone: "",
  claimantEmail: "",
  oppositeParty: "",
  oppositePartyAddress: "",
  oppositePartyPhone: "",
  amountClaimed: "",
  transactionDate: "",
  description: "",
  desiredResolution: "",
};

const HERO_STATUTES = [
  { section: "s. 2(47)", act: "CPA 2019", title: "Unfair trade practice" },
  { section: "s. 39", act: "CPA 2019", title: "Refund, replacement, compensation" },
  { section: "s. 66D", act: "IT Act 2000", title: "Cheating by personation online" },
  { section: "s. 6", act: "DPDP 2023", title: "Free, specific, informed consent" },
];

export default function HomePage() {
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [consent, setConsent] = useState<ConsentState | null>(null);
  const [consentOpen, setConsentOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [details, setDetails] = useState<CaseDetails>(EMPTY_DETAILS);
  const [category, setCategory] = useState<GrievanceCategory | "auto">("auto");
  const [evidence, setEvidence] = useState<EvidenceItem[]>([]);
  const [manifestDigest, setManifestDigest] = useState("");
  const [noticeDate, setNoticeDate] = useState<Date | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const reduceMotion = useReducedMotion();
  const dict = t(language);

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  useEffect(() => {
    const storedConsent = loadConsent();
    if (storedConsent) setConsent(storedConsent);

    const storedDraft = loadDraft();
    const today = new Date().toISOString().slice(0, 10);
    setDetails(
      storedDraft
        ? { ...EMPTY_DETAILS, ...storedDraft }
        : { ...EMPTY_DETAILS, transactionDate: today },
    );

    const storedLanguage = readJSON<LanguageCode>(STORAGE_KEYS.language, "en");
    if (LANGUAGES.some((entry) => entry.code === storedLanguage)) {
      setLanguage(storedLanguage);
    }

    setEvidence(loadEvidenceIndex());
    setConsentOpen(!storedConsent);
    setNoticeDate(new Date());
    setHydrated(true);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    if (!hydrated) return;
    writeJSON(STORAGE_KEYS.language, language);
  }, [language, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      if (consent?.purposes.localDraftStorage) saveDraft(details);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [details, consent, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (consent?.purposes.localDraftStorage) saveEvidenceIndex(evidence);
  }, [evidence, consent, hydrated]);

  useEffect(() => {
    let active = true;
    if (evidence.length === 0) {
      setManifestDigest("");
      return () => {
        active = false;
      };
    }
    computeManifestDigest(evidence)
      .then((digest) => {
        if (active) setManifestDigest(digest);
      })
      .catch(() => {
        if (active) setManifestDigest("");
      });
    return () => {
      active = false;
    };
  }, [evidence]);

  const classification = useMemo(
    () =>
      classifyGrievance(
        details.description,
        category === "auto" ? undefined : category,
      ),
    [details.description, category],
  );

  const notice = useMemo(() => {
    if (!noticeDate) return null;
    return generateNotice({
      details,
      mapping: classification.mapping,
      language,
      evidence,
      evidenceManifestDigest: manifestDigest,
      now: noticeDate,
    });
  }, [noticeDate, details, classification, language, evidence, manifestDigest]);

  const deadline = limitationDeadline(details.transactionDate);
  const amount = parseAmount(details.amountClaimed);

  const updateDetails = useCallback((patch: Partial<CaseDetails>) => {
    setDetails((previous) => ({ ...previous, ...patch }));
  }, []);

  const applyQuickChip = useCallback(
    (selection: QuickChipSelection) => {
      updateDetails({
        description: selection.text,
        transactionDate: selection.transactionDate,
      });
      setCategory(selection.category);
      notify("Example loaded. Replace every detail with your own facts.");
      window.setTimeout(() => {
        document.getElementById("grievance-transcript")?.focus({ preventScroll: true });
      }, 0);
    },
    [notify, updateDetails],
  );

  const acceptConsent = useCallback(
    (next: ConsentState) => {
      saveConsent(next);
      setConsent(next);
      setConsentOpen(false);
      notify("Consent recorded on this device. You can erase it at any time.");
    },
    [notify],
  );

  const purge = useCallback(async () => {
    const report = await wipeLocalData();
    setConsent(null);
    setDetails({ ...EMPTY_DETAILS, transactionDate: new Date().toISOString().slice(0, 10) });
    setEvidence([]);
    setManifestDigest("");
    setCategory("auto");
    setResetSignal((value) => value + 1);
    setConsentOpen(true);
    notify(
      `${dict.purgeDone} ${report.keysRemoved} local key(s) and ${report.cachesRemoved} cache(s) cleared.`,
    );
  }, [dict.purgeDone, notify]);

  const scrollToNotice = useCallback(() => {
    const target = document.getElementById("notice");
    if (target) {
      target.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
      target.focus({ preventScroll: true });
    }
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-obsidian/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <a href="/" className="flex items-center gap-2.5" aria-label="NyayaMitra AI home">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40"
              style={{
                background:
                  "radial-gradient(circle at 35% 30%, #ffd48a, #f5a623 55%, #7a4a10 100%)",
              }}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-obsidian"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              >
                <path d="M12 4v15M6 19h12M4 8h16M8 8l-3 5h6L8 8Zm8 0-3 5h6l-3-5Z" />
              </svg>
            </span>
            <span className="leading-tight">
              <span className="block font-display text-[17px] text-ash">NyayaMitra</span>
              <span className="block font-mono text-[9px] uppercase tracking-[0.24em] text-saffron-300">
                AI · Legal redress
              </span>
            </span>
          </a>

          <nav aria-label="Primary" className="ml-auto hidden items-center gap-1 md:flex">
            <a href="#workspace" className="btn-quiet">
              {dict.navHow}
            </a>
            <a href="#rights" className="btn-quiet">
              {dict.navRights}
            </a>
            <a href="#safety" className="btn-quiet">
              {dict.navSafety}
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setConsentOpen(true)}
            className="btn-ghost ml-auto hidden text-xs sm:inline-flex md:ml-2"
          >
            {consent ? "Consent" : "Review consent"}
          </button>
          <button
            type="button"
            onClick={() => void purge()}
            className="btn-ghost text-xs"
          >
            {dict.purge}
          </button>
        </div>
      </header>

      <ConfigNotice dict={dict} />

      <main>
        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:items-center">
            <div className="min-w-0">
              <p className="eyebrow flex flex-wrap items-center gap-2">
                <span aria-hidden="true" className="h-px w-8 bg-saffron/60" />
                {dict.heroEyebrow}
              </p>
              <h1 className="mt-4 text-[2.1rem] leading-[1.04] sm:text-5xl lg:text-[3.9rem]">
                <span className="text-gradient-gold">{dict.heroTitle}</span>
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-ash-dim sm:text-lg">
                {dict.heroBody}
              </p>

              <div className="mt-6 flex flex-wrap gap-1.5">
                <span className="chip chip-live">Zero-retention audio</span>
                <span className="chip">1915 · NCH</span>
                <span className="chip">e-Daakhil</span>
                <span className="chip">Works offline</span>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { value: "1915", label: dict.statNchLabel },
                  { value: "2 yrs", label: dict.statLimitLabel },
                  { value: "0 B", label: dict.statSealLabel },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border hairline bg-white/[0.025] px-4 py-3"
                  >
                    <p className="stat-value">{stat.value}</p>
                    <p className="stat-label">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <motion.aside
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="glass relative overflow-hidden p-5"
              aria-labelledby="rule-table-heading"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full orb-halo"
              />
              <div className="flex items-center justify-between gap-2">
                <p
                  id="rule-table-heading"
                  className="font-mono text-[10px] uppercase tracking-[0.2em] text-saffron-300"
                >
                  Verified rule table
                </p>
                <span className="chip">{STATUTE_SNAPSHOT}</span>
              </div>
              <ul className="mt-3 divide-y divide-white/5">
                {HERO_STATUTES.map((statute) => (
                  <li key={`${statute.act}-${statute.section}`} className="flex gap-3 py-2.5">
                    <span className="w-[74px] shrink-0 font-mono text-[11px] text-gold-soft">
                      {statute.section}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] text-ash">{statute.title}</span>
                      <span className="block text-[11px] text-ash-dim">{statute.act}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 rounded-xl border border-gold/20 bg-gold/[0.05] p-3">
                <p className="text-[11px] leading-relaxed text-ash-dim">
                  {deadline
                    ? `Limitation under s. 69 runs from ${formatLongDate(
                        details.transactionDate,
                      )} and expires on ${formatLongDate(deadline)}.`
                    : "Set the transaction date and we will compute the two-year limitation date under s. 69."}
                  {amount !== null ? ` Claim value: Rs ${amount.toLocaleString("en-IN")}.` : ""}
                </p>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-ash-dim">
                Statutory mapping is deterministic. The interface never invents a section;
                the Django engine is checked against the same closed registry.
              </p>
            </motion.aside>
          </div>
        </section>

        <section
          id="workspace"
          tabIndex={-1}
          aria-label="Grievance workspace"
          className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
        >
          <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
            <div className="min-w-0 lg:col-span-7">
              <QuickChips onSelect={applyQuickChip} />
              <div className="mt-4">
                <VoiceOrb
                  dict={dict}
                  language={language}
                  onLanguageChange={setLanguage}
                  transcript={details.description}
                  onTranscriptChange={(value) => updateDetails({ description: value })}
                  consent={consent}
                  onRequestConsent={() => setConsentOpen(true)}
                  category={category}
                  onCategoryChange={setCategory}
                  matchedTerms={classification.matchedTerms}
                  onMap={scrollToNotice}
                />
              </div>
            </div>
            <div className="min-w-0 lg:col-span-5">
              <EvidenceUploader
                dict={dict}
                items={evidence}
                onChange={setEvidence}
                manifestDigest={manifestDigest}
                resetSignal={resetSignal}
                onToast={notify}
              />
            </div>
          </div>

          <div className="mt-4 lg:mt-5">
            {hydrated && notice ? (
              <GrievanceCard
                dict={dict}
                details={details}
                onDetailsChange={updateDetails}
                mapping={classification.mapping}
                notice={notice}
                evidence={evidence}
                manifestDigest={manifestDigest}
                confidence={
                  details.description.trim().length >= 20 ? classification.confidence : 0
                }
                language={language}
                consent={consent}
                onToast={notify}
              />
            ) : (
              <div
                className="glass flex min-h-[240px] items-center justify-center p-6"
                role="status"
                aria-live="polite"
              >
                <p className="text-sm text-ash-dim">
                  Preparing your statutory workspace…
                </p>
              </div>
            )}
          </div>

          {hydrated && notice ? (
            <div className="mt-4 lg:mt-5">
              <CountdownTracker notice={notice} onToast={notify} />
            </div>
          ) : null}
        </section>

        <section
          id="rights"
          aria-labelledby="rights-heading"
          className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8"
        >
          <div className="grid gap-4 md:grid-cols-3">
            <article className="glass p-5">
              <p className="eyebrow">DPDP · 2023</p>
              <h2 id="rights-heading" className="mt-2 text-lg text-ash">
                Your data rights
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ash-dim">
                Purpose-by-purpose consent (s. 6), access to what is processed (s. 11),
                correction and erasure (s. 12), and grievance redressal (s. 13). Every
                right here is exercised inside this browser.
              </p>
            </article>
            <article className="glass p-5">
              <p className="eyebrow">Consumer · 2019</p>
              <h2 className="mt-2 text-lg text-ash">What you can claim</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ash-dim">
                Removal of a defect, replacement, refund with interest, compensation for
                loss or injury, and costs — s. 39(1)(a) to (e). File within two years of
                the cause of action under s. 69.
              </p>
            </article>
            <article className="glass p-5">
              <p className="eyebrow">Safety</p>
              <h2 id="safety" className="mt-2 scroll-mt-24 text-lg text-ash">
                What this tool will not do
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ash-dim">
                It will not give legal advice, appear for you, or promise an outcome. It
                will not store audio, run trackers, or send your evidence anywhere.
              </p>
            </article>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-obsidian-900/60">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-xl">
              <p className="font-display text-lg text-ash">NyayaMitra AI</p>
              <p className="mt-1 text-xs leading-relaxed text-ash-dim">
                {NON_ADVOCATE_DISCLAIMER}
              </p>
              <p className="mt-2 text-xs text-ash-dim">{dict.footerEnglishNote}</p>
            </div>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-2 text-xs">
              <dt className="text-ash-dim">Statute snapshot</dt>
              <dd className="font-mono text-gold-soft">{STATUTE_SNAPSHOT}</dd>
              <dt className="text-ash-dim">Rule engine</dt>
              <dd className="text-ash-dim">Deterministic registry</dd>
              <dt className="text-ash-dim">Runtime mode</dt>
              <dd
                data-testid="runtime-mode"
                className={isKeyless() ? "text-saffron-300" : "text-verdict-allow"}
              >
                {isKeyless() ? "Local mode · no keys" : "Statutory engine linked"}
              </dd>
              <dt className="text-ash-dim">Audio retained</dt>
              <dd className="font-mono text-verdict-allow">0 bytes</dd>
              <dt className="text-ash-dim">Local erasure</dt>
              <dd>
                <button
                  type="button"
                  onClick={() => void purge()}
                  className="text-saffron-300 underline underline-offset-4 hover:text-saffron-400"
                >
                  {dict.purge}
                </button>
              </dd>
            </dl>
          </div>
          <p className="mt-6 border-t border-white/5 pt-4 text-[11px] text-ash-dim">
            {dict.footerDisclaimer} Provisions are reproduced in summary for self-help
            drafting; verify the current text on India Code before filing.
          </p>
        </div>
      </footer>

      <ConsentModal
        open={consentOpen}
        dict={dict}
        language={language}
        onAccept={acceptConsent}
        onClose={consent ? () => setConsentOpen(false) : undefined}
      />

      <div
        aria-live="polite"
        role="status"
        className={`pointer-events-none fixed inset-x-3 bottom-4 z-40 mx-auto max-w-md transition-opacity duration-300 sm:inset-x-auto sm:right-6 ${
          toast ? "opacity-100" : "opacity-0"
        }`}
      >
        {toast ? (
          <div className="glass-strong flex items-start gap-2 px-4 py-3 text-xs text-ash">
            <span aria-hidden="true" className="mt-0.5 text-verdict-allow">
              ●
            </span>
            <span>{toast.message}</span>
          </div>
        ) : null}
      </div>
    </>
  );
}
