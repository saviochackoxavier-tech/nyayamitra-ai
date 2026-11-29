"use client";

import type { GeneratedNotice } from "@/lib/types";
import { NOTICE_WAIT_DAYS } from "@/lib/text";

interface Props {
  notice: GeneratedNotice;
  phone: string;
  onPhoneChange: (value: string) => void;
}

function clip(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}...`;
}

/**
 * WhatsApp wants the international number as digits, without "+", spaces or
 * hyphens. Indian numbers are the common case: 10 digits get the 91 prefix,
 * a leading 0 is dropped, and longer numbers keep their country code.
 */
export function normaliseWhatsappPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  let value = digits;
  if (value.length === 11 && value.startsWith("0")) value = value.slice(1);
  if (value.length === 10) value = `91${value}`;
  if (value.length < 10 || value.length > 15) return null;
  return value;
}

/**
 * A compact, human-readable summary. It deliberately omits the full notice so
 * the URL stays well inside messaging-app limits; the PDF remains the document
 * of record.
 */
export function buildWhatsappSummary(notice: GeneratedNotice): string {
  const section = (prefix: string) =>
    notice.sections.find((entry) => entry.heading.startsWith(prefix));

  const facts = section("II")?.paragraphs.join(" ") ?? "";
  const relief =
    section("IV")?.bullets?.[0] ??
    "Refund and compensation under the Consumer Protection Act, 2019.";
  const evidenceCount = section("VII")?.bullets?.length ?? 0;
  const opposite =
    notice.nchDraft.fields.find((field) => field.label === "Opposite party")?.value ??
    "the opposite party";

  const grounds = Array.from(
    new Set(
      (section("III")?.bullets ?? [])
        .map((line) => line.match(/s\.\s?\d+[A-Z]?(?:\([0-9A-Z]+\))?/)?.[0])
        .filter((value): value is string => Boolean(value)),
    ),
  ).slice(0, 6);

  return [
    "NyayaMitra AI - statutory notice",
    `Ref: ${notice.reference}`,
    `To: ${opposite}`,
    `Subject: ${notice.subject}`,
    "",
    `Facts: ${clip(facts, 420)}`,
    `Grounds: ${grounds.join(", ") || "Consumer Protection Act, 2019"}`,
    `Relief: ${clip(relief, 220)}`,
    `Evidence: ${evidenceCount} item(s). Manifest SHA-256: ${
      notice.evidenceManifestDigest || "not computed"
    }.`,
    `Please respond within ${NOTICE_WAIT_DAYS} days of this message.`,
    "",
    "Self-help notice, not legal advice. The full PDF is available from the sender.",
  ].join("\n");
}

export function buildWhatsappUrl(
  notice: GeneratedNotice,
  phone: string,
): string | null {
  const normalised = normaliseWhatsappPhone(phone);
  if (!normalised) return null;
  return `https://api.whatsapp.com/send?phone=${normalised}&text=${encodeURIComponent(
    buildWhatsappSummary(notice),
  )}`;
}

export function WhatsappButton({ notice, phone, onPhoneChange }: Props) {
  const href = buildWhatsappUrl(notice, phone);
  const empty = phone.trim().length === 0;
  const invalid = !empty && !href;

  return (
    <div className="mt-3 rounded-xl border hairline bg-white/[0.02] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-saffron-300">
          Send to the seller
        </p>
        <span className="chip">Third-party app</span>
      </div>

      <label htmlFor="opposite-whatsapp" className="field-label mt-2 block">
        Seller&apos;s WhatsApp number
      </label>
      <div className="mt-1 flex flex-col gap-2 sm:flex-row">
        <input
          id="opposite-whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={18}
          value={phone}
          onChange={(event) =>
            onPhoneChange(event.target.value.replace(/[^\d+\s()-]/g, "").slice(0, 18))
          }
          placeholder="+91 98765 43210"
          aria-describedby="whatsapp-help"
          aria-invalid={invalid}
          className="field min-w-0 flex-1"
        />
        {href ? (
          <a
            data-testid="whatsapp-link"
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            className="btn-primary shrink-0 text-xs"
          >
            Open WhatsApp
          </a>
        ) : (
          <button
            type="button"
            disabled
            className="btn-primary shrink-0 text-xs disabled:cursor-not-allowed disabled:opacity-50"
          >
            Open WhatsApp
          </button>
        )}
      </div>

      <p id="whatsapp-help" className="mt-1.5 text-[11px] leading-relaxed text-ash-dim">
        {empty
          ? "Use the number printed on the invoice or the seller's grievance page. Add the country code if it is not +91."
          : invalid
            ? "That number is not valid. Use 10 digits, or the country code plus the number."
            : "Opens WhatsApp with a summary of this notice. NyayaMitra sends nothing; WhatsApp receives the text only when you press send there."}
      </p>
    </div>
  );
}
