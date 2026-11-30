/**
 * Notice and NCH draft generation.
 *
 * The generated document is a first-person notice by the consumer. It never
 * purports to be drafted by an advocate and never cites a provision that is not
 * in STATUTE_REGISTRY.
 */

import {
  NON_ADVOCATE_DISCLAIMER,
  limitationDeadline,
  forumForAmount,
  REDRESS_CHANNELS,
  STATUTE_SNAPSHOT,
} from "./statutes";
import type {
  CaseDetails,
  GeneratedNotice,
  LanguageCode,
  RuleMapping,
  StatuteRef,
} from "./types";
import {
  amountInWords,
  formatLongDate,
  formatRupees,
  parseAmount,
  referenceNumber,
  sanitizeText,
  NOTICE_WAIT_DAYS,
} from "./text";

export interface NoticeInput {
  details: CaseDetails;
  mapping: RuleMapping;
  language: LanguageCode;
  evidence: Array<{ name: string; size: number; sha256: string }>;
  evidenceManifestDigest: string;
  now?: Date;
}

function orPlaceholder(value: string, placeholder: string): string {
  const clean = sanitizeText(value, 500);
  return clean || placeholder;
}

function statuteLine(statute: StatuteRef): string {
  return `${statute.act}, ${statute.section} — ${statute.title}. ${statute.relevance}`;
}

export function generateNotice(input: NoticeInput): GeneratedNotice {
  const { details, mapping, evidence, evidenceManifestDigest, language } = input;
  const now = input.now ?? new Date();
  const amount = parseAmount(details.amountClaimed);
  const causeDate = details.transactionDate || now.toISOString().slice(0, 10);
  const deadline = limitationDeadline(causeDate);
  const fora = forumForAmount(amount);

  const claimant = orPlaceholder(details.claimantName, "[Your full name]");
  const claimantAddress = orPlaceholder(
    details.claimantAddress,
    "[Your postal address]",
  );
  const opposite = orPlaceholder(
    details.oppositeParty,
    "[Name of the seller, service provider or platform]",
  );
  const oppositeAddress = orPlaceholder(
    details.oppositePartyAddress,
    "[Registered or corporate address of the opposite party]",
  );
  const description = orPlaceholder(
    details.description,
    "The grievance is summarised in the attached transcript and evidence index.",
  );
  const resolution = orPlaceholder(
    details.desiredResolution,
    mapping.reliefs[0] ?? "Refund of the amount paid together with compensation.",
  );
  const contactLine = [
    details.claimantPhone ? `Phone: ${sanitizeText(details.claimantPhone, 20)}` : "",
    details.claimantEmail ? `Email: ${sanitizeText(details.claimantEmail, 120)}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const subject = `Statutory notice under the Consumer Protection Act, 2019 — ${mapping.label}`;
  const reference = referenceNumber(`${claimant}:${opposite}:${causeDate}`, now);
  const responseDeadline = new Date(now.getTime());
  responseDeadline.setDate(responseDeadline.getDate() + NOTICE_WAIT_DAYS);

  const sections = [
    {
      heading: "I. Parties",
      paragraphs: [
        `FROM: ${claimant}, residing at ${claimantAddress}.${contactLine ? ` ${contactLine}.` : ""}`,
        `TO: ${opposite}, at ${oppositeAddress}.`,
        `This notice is issued in my individual capacity as a consumer under s. 2(7) of the Consumer Protection Act, 2019. It is not issued through an advocate.`,
      ],
    },
    {
      heading: "II. Facts giving rise to the grievance",
      paragraphs: [
        `Date of cause of action: ${formatLongDate(causeDate)}.`,
        description,
        amount !== null
          ? `Amount paid / claimed: ${formatRupees(amount)} (Rupees ${amountInWords(amount)}).`
          : "Amount claimed: to be quantified with invoices.",
      ],
    },
    {
      heading: "III. Statutory grounds",
      paragraphs: [
        `I rely on the following provisions, read with s. 2(6) of the Consumer Protection Act, 2019:`,
      ],
      bullets: mapping.statutes.map(statuteLine),
    },
    {
      heading: "IV. Relief sought",
      paragraphs: [
        `I call upon you to resolve the grievance within ${NOTICE_WAIT_DAYS} days of receipt of this notice, specifically by:`,
      ],
      bullets: [...mapping.reliefs, `My requested resolution: ${resolution}`],
    },
    {
      heading: "V. Limitation",
      paragraphs: [
        `Under s. 69 of the Consumer Protection Act, 2019 a complaint must be filed within two years from the date on which the cause of action arose. On the facts stated above, that period expires on ${formatLongDate(deadline)}.`,
        "This notice is issued without prejudice to my right to approach the appropriate Consumer Commission, the Central Consumer Protection Authority, the National Consumer Helpline, or any other authority.",
      ],
    },
    {
      heading: "VI. Forum and filing route",
      paragraphs: [
        `Having regard to the amount claimed, the appropriate forum is the ${fora.commission} (${fora.section}). ${fora.note}`,
        `Administrative escalation is available through the ${REDRESS_CHANNELS.nch.label} (1915) and filing through e-Jagriti.`,
      ],
    },
    {
      heading: "VII. Evidence and integrity",
      paragraphs: [
        evidence.length
          ? `The following ${evidence.length} item(s) are preserved on my device and were hashed with SHA-256 at the time of collection. The hashes below are offered so that any later alteration can be detected.`
          : "No digital evidence has been indexed yet. Supporting documents will be produced with the complaint.",
        `Evidence manifest digest (SHA-256): ${evidenceManifestDigest || "not computed"}.`,
      ],
      bullets: evidence.length
        ? evidence.map(
            (item) =>
              `${item.name} (${item.size.toLocaleString("en-IN")} bytes) — SHA-256 ${item.sha256}`,
          )
        : undefined,
    },
    {
      heading: "VIII. Declaration",
      paragraphs: [
        `The facts stated above are true to the best of my knowledge and are supported by the evidence indexed with this notice. I have not suppressed any material fact.`,
        `This notice was prepared using NyayaMitra AI, a self-help drafting tool. I have read the non-advocate disclaimer and understand that no legal advice has been given. Statute snapshot: ${STATUTE_SNAPSHOT}.`,
        `Issued on ${formatLongDate(now)}.`,
        `Signed: ______________________  (${claimant})`,
      ],
    },
  ];

  const nchNarrative = [
    `I paid ${amount !== null ? formatRupees(amount) : "an amount"} to ${opposite} on ${formatLongDate(causeDate)} for ${mapping.label.toLowerCase()}.`,
    description,
    `I seek: ${resolution}`,
    `I have preserved ${evidence.length} digital evidence item(s). Manifest SHA-256: ${evidenceManifestDigest || "not computed"}.`,
    `I have sent a written notice dated ${formatLongDate(now)} and await a response within ${NOTICE_WAIT_DAYS} days.`,
  ];

  const wordCount = sections.reduce(
    (sum, section) =>
      sum +
      section.heading.split(/\s+/).length +
      section.paragraphs.join(" ").split(/\s+/).length +
      (section.bullets?.join(" ").split(/\s+/).length ?? 0),
    0,
  );

  return {
    title: "Legal Notice — Consumer Protection Act, 2019",
    subject,
    reference,
    generatedAt: now.toISOString(),
    language,
    category: mapping.category,
    sections,
    evidenceManifestDigest,
    disclaimer: NON_ADVOCATE_DISCLAIMER,
    wordCount,
    nchDraft: {
      fields: [
        { label: "Complainant", value: claimant },
        { label: "Contact", value: contactLine || "—" },
        { label: "Opposite party", value: opposite },
        { label: "Opposite party address", value: oppositeAddress },
        { label: "Product / service", value: mapping.label },
        { label: "Amount paid", value: amount !== null ? formatRupees(amount) : "Not stated" },
        { label: "Date of transaction", value: formatLongDate(causeDate) },
        { label: "Suggested forum", value: `${fora.commission} (${fora.section})` },
        { label: "Notice reference", value: reference },
        { label: "Evidence manifest SHA-256", value: evidenceManifestDigest || "Not computed" },
      ],
      narrative: nchNarrative,
    },
  };
}

export function noticeToPlainText(notice: GeneratedNotice): string {
  const lines: string[] = [
    notice.title,
    `Reference: ${notice.reference}`,
    `Subject: ${notice.subject}`,
    "",
  ];
  for (const section of notice.sections) {
    lines.push(section.heading.toUpperCase());
    for (const paragraph of section.paragraphs) lines.push(paragraph, "");
    for (const bullet of section.bullets ?? []) lines.push(`  - ${bullet}`);
    lines.push("");
  }
  lines.push("DISCLAIMER", notice.disclaimer);
  return lines.join("\n");
}

export function nchToPlainText(notice: GeneratedNotice): string {
  const lines: string[] = ["NATIONAL CONSUMER HELPLINE — DRAFT", ""];
  for (const field of notice.nchDraft.fields) {
    lines.push(`${field.label}: ${field.value}`);
  }
  lines.push("", "NARRATIVE", ...notice.nchDraft.narrative, "", notice.disclaimer);
  return lines.join("\n");
}
