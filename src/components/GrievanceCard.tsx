"use client";

import { useState } from "react";
import type {
  CaseDetails,
  ConsentState,
  EvidenceItem,
  GeneratedNotice,
  LanguageCode,
  RuleMapping,
} from "@/lib/types";
import type { Dict } from "@/lib/i18n";
import { NON_ADVOCATE_DISCLAIMER, STATUTE_SNAPSHOT } from "@/lib/statutes";
import { exportNoticePdf, printNotice, downloadTextFile } from "@/lib/exportPdf";
import { nchToPlainText, noticeToPlainText } from "@/lib/notice";
import { analyzeWithEngine, engineConfigured, type EngineResponse } from "@/lib/api";
import { WhatsappButton } from "@/components/WhatsappButton";

interface Props {
  dict: Dict;
  details: CaseDetails;
  onDetailsChange: (patch: Partial<CaseDetails>) => void;
  mapping: RuleMapping;
  notice: GeneratedNotice;
  evidence: EvidenceItem[];
  manifestDigest: string;
  confidence: number;
  language: LanguageCode;
  consent: ConsentState | null;
  onToast: (message: string) => void;
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  inputMode?: "text" | "numeric" | "tel" | "email";
  autoComplete?: string;
  hint?: string;
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
  hint,
}: FieldProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="field"
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-[11px] text-ash-dim">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function GrievanceCard({
  dict,
  details,
  onDetailsChange,
  mapping,
  notice,
  evidence,
  manifestDigest,
  confidence,
  language,
  consent,
  onToast,
}: Props) {
  const [tab, setTab] = useState<"notice" | "nch">("notice");
  const [engine, setEngine] = useState<EngineResponse | null>(null);
  const [engineLoading, setEngineLoading] = useState(false);

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(`${label} copied to the clipboard.`);
    } catch {
      onToast("Copy failed — select the text manually.");
    }
  };

  const verifyWithEngine = async () => {
    setEngineLoading(true);
    const result = await analyzeWithEngine(details.description, language, mapping.category);
    setEngineLoading(false);
    if (!result) {
      onToast("Statutory engine unreachable. The local rule table stays authoritative.");
      return;
    }
    setEngine(result);
    onToast(`Server engine returned ${result.mapping.statutes.length} provisions.`);
  };

  return (
    <section id="notice" aria-labelledby="notice-heading" className="glass p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">03 · {dict.noticeTitle}</p>
          <h2 id="notice-heading" className="mt-2 text-xl text-ash sm:text-2xl">
            Statutory mapping &amp; notice
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ash-dim">
            Every section below is drawn from a closed registry verified against India
            Code on {STATUTE_SNAPSHOT}. Nothing is generated outside it.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <span className="chip chip-live">
            {confidence > 0 ? `${Math.round(confidence * 100)}% match` : "Awaiting facts"}
          </span>
          <span className="chip">Snapshot {STATUTE_SNAPSHOT}</span>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <div className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-gold/25 bg-gold/[0.045] p-4">
            <h3 className="font-display text-lg text-gold-soft">{mapping.label}</h3>
            <p className="mt-1 text-sm leading-relaxed text-ash-dim">
              {mapping.plainSummary}
            </p>

            <h4 className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-ash-dim">
              Provisions relied on
            </h4>
            <ul className="mt-2 max-h-64 space-y-2 overflow-y-auto pr-1">
              {mapping.statutes.map((statute) => (
                <li
                  key={`${statute.act}-${statute.section}`}
                  className="rounded-lg border hairline bg-obsidian-900/60 p-2.5"
                >
                  <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-ash">
                    <span className="font-mono text-[12px] text-saffron-300">
                      {statute.section}
                    </span>
                    <span>{statute.title}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-ash-dim">{statute.act}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ash-dim">
                    {statute.relevance}
                  </p>
                </li>
              ))}
            </ul>

            <h4 className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-ash-dim">
              Relief available
            </h4>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-ash-dim">
              {mapping.reliefs.map((relief) => (
                <li key={relief}>{relief}</li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {mapping.forums.map((forum) => (
                <a
                  key={forum.label}
                  href={forum.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="chip hover:border-saffron/60 hover:text-ash"
                >
                  {forum.label}
                  {forum.phone ? ` · ${forum.phone}` : ""}
                </a>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-ash-dim">
              {mapping.forums[0]?.detail}
            </p>
          </div>

          <div className="rounded-2xl border hairline bg-white/[0.02] p-4">
            <h3 className="text-sm font-semibold text-ash">Notice details</h3>
            <p className="mt-1 text-xs text-ash-dim">
              Only what you enter here appears in the notice. Fields left blank show
              bracketed placeholders you can complete later.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Field
                id="claimant-name"
                label="Your full name"
                value={details.claimantName}
                onChange={(value) => onDetailsChange({ claimantName: value })}
                placeholder="As printed on your ID"
                autoComplete="name"
              />
              <Field
                id="claimant-phone"
                label="Phone"
                value={details.claimantPhone}
                onChange={(value) => onDetailsChange({ claimantPhone: value })}
                placeholder="+91"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
              />
              <Field
                id="claimant-email"
                label="Email"
                value={details.claimantEmail}
                onChange={(value) => onDetailsChange({ claimantEmail: value })}
                placeholder="you@example.com"
                type="email"
                inputMode="email"
                autoComplete="email"
              />
              <Field
                id="transaction-date"
                label="Date of transaction"
                value={details.transactionDate}
                onChange={(value) => onDetailsChange({ transactionDate: value })}
                type="date"
                hint="Starts the two-year limitation clock under s. 69."
              />
              <div className="sm:col-span-2">
                <Field
                  id="claimant-address"
                  label="Your postal address"
                  value={details.claimantAddress}
                  onChange={(value) => onDetailsChange({ claimantAddress: value })}
                  placeholder="House, street, city, State, PIN"
                  autoComplete="street-address"
                />
              </div>
              <Field
                id="opposite-party"
                label="Opposite party"
                value={details.oppositeParty}
                onChange={(value) => onDetailsChange({ oppositeParty: value })}
                placeholder="Seller, platform or service provider"
              />
              <Field
                id="amount-claimed"
                label="Amount claimed (Rs)"
                value={details.amountClaimed}
                onChange={(value) => onDetailsChange({ amountClaimed: value })}
                placeholder="12499"
                inputMode="numeric"
                hint="Sets the pecuniary forum under s. 34 / 47 / 58."
              />
              <div className="sm:col-span-2">
                <Field
                  id="opposite-address"
                  label="Opposite party address"
                  value={details.oppositePartyAddress}
                  onChange={(value) => onDetailsChange({ oppositePartyAddress: value })}
                  placeholder="Registered office or corporate address"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="desired-resolution" className="field-label">
                  Resolution you want
                </label>
                <textarea
                  id="desired-resolution"
                  value={details.desiredResolution}
                  onChange={(event) =>
                    onDetailsChange({ desiredResolution: event.target.value })
                  }
                  rows={2}
                  className="field resize-y"
                  placeholder="Full refund of Rs 12,499 with interest and compensation of Rs 25,000."
                />
              </div>
            </div>
          </div>

          {engineConfigured() ? (
            <div className="rounded-2xl border hairline bg-white/[0.02] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-ash">
                    Independent statutory check
                  </h3>
                  <p className="mt-0.5 text-xs text-ash-dim">
                    Cross-check this mapping against the Django rule engine.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void verifyWithEngine()}
                  disabled={
                    engineLoading ||
                    !consent?.purposes.statutoryMapping ||
                    details.description.trim().length < 20
                  }
                  className="btn-ghost text-xs"
                >
                  {engineLoading ? "Checking…" : "Verify with engine"}
                </button>
              </div>
              {engine ? (
                <div className="mt-3 rounded-xl border border-verdict-allow/30 bg-verdict-allow/[0.05] p-3 text-xs text-ash-dim">
                  <p className="text-verdict-allow">
                    Engine: {engine.engine} · category {engine.mapping.category}
                    {engine.mapping.category === mapping.category
                      ? " · matches the local mapping"
                      : " · differs from the local mapping, review the provisions"}
                  </p>
                  <p className="mt-1">{engine.retention}</p>
                </div>
              ) : null}
              {!consent?.purposes.statutoryMapping ? (
                <p className="mt-2 text-[11px] text-ash-dim">
                  Grant the statutory-mapping consent purpose to use the server engine.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Draft type"
              className="flex gap-1 rounded-full border hairline bg-obsidian-900/60 p-1"
            >
              <button
                type="button"
                role="tab"
                id="tab-notice"
                aria-selected={tab === "notice"}
                aria-controls="panel-notice"
                onClick={() => setTab("notice")}
                className={`rounded-full px-3.5 py-2 text-xs font-medium transition ${
                  tab === "notice"
                    ? "bg-saffron text-obsidian"
                    : "text-ash-dim hover:text-ash"
                }`}
              >
                Legal notice
              </button>
              <button
                type="button"
                role="tab"
                id="tab-nch"
                aria-selected={tab === "nch"}
                aria-controls="panel-nch"
                onClick={() => setTab("nch")}
                className={`rounded-full px-3.5 py-2 text-xs font-medium transition ${
                  tab === "nch"
                    ? "bg-saffron text-obsidian"
                    : "text-ash-dim hover:text-ash"
                }`}
              >
                NCH draft
              </button>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ash-dim">
              {notice.wordCount} words
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-primary text-xs"
              onClick={() => {
                const result = exportNoticePdf(notice);
                if (result.method === "print") {
                  onToast(result.reason ?? "Opening the print dialog.");
                } else {
                  onToast("PDF downloaded. Keep the evidence originals with it.");
                }
              }}
            >
              {dict.downloadLabel}
            </button>
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={() => printNotice(notice)}
            >
              {dict.printLabel}
            </button>
            <button
              type="button"
              className="btn-ghost text-xs"
              onClick={() =>
                void copy(
                  tab === "notice" ? noticeToPlainText(notice) : nchToPlainText(notice),
                  tab === "notice" ? "Notice" : "NCH draft",
                )
              }
            >
              {dict.copyLabel}
            </button>
            <button
              type="button"
              className="btn-quiet text-xs"
              onClick={() =>
                downloadTextFile(
                  `nyayamitra-${tab === "notice" ? "notice" : "nch-draft"}.txt`,
                  tab === "notice" ? noticeToPlainText(notice) : nchToPlainText(notice),
                )
              }
            >
              .txt
            </button>
          </div>

          <WhatsappButton
            notice={notice}
            phone={details.oppositePartyPhone}
            onPhoneChange={(value) => onDetailsChange({ oppositePartyPhone: value })}
          />

          <div
            id="panel-notice"
            role="tabpanel"
            aria-labelledby="tab-notice"
            hidden={tab !== "notice"}
            className="notice-sheet mt-3 max-h-[600px] overflow-y-auto rounded-2xl border hairline p-4 sm:p-5"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-saffron-300">
              {notice.reference}
            </p>
            <h3 className="mt-2 font-display text-xl text-ash">{notice.title}</h3>
            <p className="mt-1 text-sm font-medium text-gold-soft">{notice.subject}</p>
            <div className="mt-4 space-y-4">
              {notice.sections.map((section) => (
                <div
                  key={section.heading}
                  data-testid={
                    section.heading.startsWith("VII.") ? "notice-section-vii" : undefined
                  }
                >
                  <h4 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-saffron-300">
                    {section.heading}
                  </h4>
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="mt-1.5 break-words text-[13px] leading-relaxed text-ash-dim"
                    >
                      {paragraph}
                    </p>
                  ))}
                  {section.bullets?.length ? (
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[12px] leading-relaxed text-ash-dim">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="break-words">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div
            id="panel-nch"
            role="tabpanel"
            aria-labelledby="tab-nch"
            hidden={tab !== "nch"}
            className="notice-sheet mt-3 max-h-[600px] overflow-y-auto rounded-2xl border hairline p-4 sm:p-5"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-saffron-300">
              National Consumer Helpline · draft
            </p>
            <h3 className="mt-2 font-display text-xl text-ash">
              NCH complaint draft
            </h3>
            <dl className="mt-3 divide-y divide-white/5">
              {notice.nchDraft.fields.map((field) => (
                <div key={field.label} className="grid gap-1 py-2 sm:grid-cols-[38%_1fr]">
                  <dt className="text-[11px] uppercase tracking-[0.12em] text-ash-dim">
                    {field.label}
                  </dt>
                  <dd className="break-words text-[13px] text-ash">{field.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 space-y-2">
              {notice.nchDraft.narrative.map((paragraph) => (
                <p
                  key={paragraph}
                  className="break-words text-[13px] leading-relaxed text-ash-dim"
                >
                  {paragraph}
                </p>
              ))}
            </div>
            <a
              href="https://consumerhelpline.gov.in"
              target="_blank"
              rel="noreferrer noopener"
              className="btn-ghost mt-4 text-xs"
            >
              Open consumerhelpline.gov.in
            </a>
            <p className="mt-2 text-[11px] text-ash-dim">
              Paste this into the NCH portal or read it to 1915. Evidence hashes help
              the officer match your documents.
            </p>
          </div>

          <div className="mt-3 rounded-xl border border-saffron/30 bg-saffron/[0.06] p-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-saffron-300">
              Non-advocate disclaimer
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-ash-dim">
              {NON_ADVOCATE_DISCLAIMER}
            </p>
            <p className="mt-2 text-[11px] text-ash-dim">
              {notice.evidenceManifestDigest
                ? `Evidence manifest SHA-256: ${notice.evidenceManifestDigest}`
                : "No evidence manifest digest yet."}
              {evidence.length > 0 ? ` · ${evidence.length} indexed item(s)` : ""}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
