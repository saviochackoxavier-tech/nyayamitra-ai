/** Text utilities shared by the notice generator, PDF writer and API client. */

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Input sanitisation for anything a user types or speaks. Removes control
 * characters, collapses runaway whitespace and clamps length. Never strips
 * letters of Indian scripts, and never interprets markup.
 */
export function sanitizeText(input: unknown, maxLength = 8000): string {
  if (typeof input !== "string") return "";
  return input
    .normalize("NFC")
    .replace(CONTROL_CHARS, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLength);
}

/**
 * Sanitisation for live typing: strips control characters without trimming,
 * so spaces and newlines behave normally while the user is still writing.
 */
export function sanitizeUserTyping(input: string, maxLength = 8000): string {
  return input.normalize("NFC").replace(CONTROL_CHARS, "").slice(0, maxLength);
}

/** Escapes text for safe interpolation into a PDF literal string. */
export function escapePdfText(input: string): string {
  return input
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/\r/g, "");
}

/** True when text contains characters the standard PDF font cannot encode. */
export function hasNonLatinScript(input: string): boolean {
  return /[^\u0000-\u00FF]/.test(input);
}

/** Rs formatting in the Indian digit grouping (12,34,567). */
export function formatRupees(value: number): string {
  if (!Number.isFinite(value)) return "Rs 0";
  return `Rs ${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(value)}`;
}

export function parseAmount(input: string): number | null {
  const cleaned = input.replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) && value >= 0 ? value : null;
}

const ONES = [
  "",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
const TENS = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
];

function twoDigits(n: number): string {
  if (n < 20) return ONES[n] ?? "";
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${TENS[tens] ?? ""}${ones ? ` ${ONES[ones]}` : ""}`.trim();
}

function threeDigits(n: number): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundreds) parts.push(`${ONES[hundreds] ?? ""} hundred`);
  if (rest) parts.push(twoDigits(rest));
  return parts.join(" ");
}

/**
 * Indian-numbering amount in words, used in the notice where a figure alone is
 * ambiguous ("Rupees Twelve Lakh Thirty Four Thousand Only").
 */
export function amountInWords(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount) || amount <= 0) {
    return "amount to be quantified";
  }
  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);
  if (rupees === 0) return `${twoDigits(paise)} paise only`;

  const crore = Math.floor(rupees / 10_000_000);
  const lakh = Math.floor((rupees % 10_000_000) / 100_000);
  const thousand = Math.floor((rupees % 100_000) / 1000);
  const rest = rupees % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${threeDigits(crore)} crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} thousand`);
  if (rest) parts.push(threeDigits(rest));

  const words = parts.join(" ").replace(/\s+/g, " ").trim();
  const capitalised = words.charAt(0).toUpperCase() + words.slice(1);
  return `${capitalised}${paise ? ` and ${twoDigits(paise)} paise` : ""} only`;
}

/** ISO date (YYYY-MM-DD) rendered as "29 November 2026". */
export function formatLongDate(input: string | Date | null): string {
  if (!input) return "—";
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export const NOTICE_WAIT_DAYS = 15;

export function referenceNumber(seed: string, at = new Date()): string {
  const year = at.getFullYear();
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return `NM/${year}/${hash.toString(36).toUpperCase().padStart(6, "0").slice(0, 6)}`;
}
