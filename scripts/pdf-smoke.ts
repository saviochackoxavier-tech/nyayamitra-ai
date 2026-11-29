import { mkdirSync, writeFileSync } from "node:fs";
import { buildNoticePdf } from "../src/lib/exportPdf";
import { generateNotice } from "../src/lib/notice";
import { classifyGrievance } from "../src/lib/statutes";

const classification = classifyGrievance(
  "On 3 November I paid Rs 12,499 to an online seller for a washing machine. " +
    "It was never delivered and the refund was refused.",
);

const notice = generateNotice({
  mapping: classification.mapping,
  language: "en",
  now: new Date("2026-11-29T10:00:00Z"),
  evidence: [
    { name: "invoice-1187.pdf", size: 248_120, sha256: "a".repeat(64) },
    { name: "chat-screenshot.png", size: 512_000, sha256: "b".repeat(64) },
  ],
  evidenceManifestDigest: "c".repeat(64),
  details: {
    claimantName: "Asha Ramesh",
    claimantAddress: "12 Rose Lane, Kochi, Kerala 682001",
    claimantPhone: "+91 98765 43210",
    claimantEmail: "asha@example.org",
    oppositeParty: "QuickBuy Marketplace Pvt Ltd",
    oppositePartyAddress: "4th Floor, Tower B, Bengaluru, Karnataka 560001",
    oppositePartyPhone: "+91 98765 43210",
    amountClaimed: "12499",
    transactionDate: "2026-11-03",
    description:
      "I paid Rs 12,499 for a washing machine. It was never delivered and the refund was refused.",
    desiredResolution:
      "Full refund of Rs 12,499 with interest and compensation of Rs 25,000.",
  },
});

const bytes = buildNoticePdf(notice);
mkdirSync(".tmp", { recursive: true });
writeFileSync(".tmp/notice-smoke.pdf", bytes);

const text = new TextDecoder("latin1").decode(bytes);
const checks = {
  pdfHeader: text.startsWith("%PDF-1.7"),
  eof: text.trimEnd().endsWith("%%EOF"),
  hasXref: text.includes("\nxref\n") && text.includes("startxref"),
  pageObjects: (text.match(/\/Type \/Page\b/g) ?? []).length,
  objectCount: (text.match(/^\d+ 0 obj$/gm) ?? []).length,
  endObjectCount: (text.match(/^endobj$/gm) ?? []).length,
  citesSection35: text.includes("s. 35"),
  citesSection69: text.includes("s. 69"),
  hasManifest: text.includes("c".repeat(64)),
  hasParties: text.includes("Asha Ramesh") && text.includes("QuickBuy Marketplace"),
  hasRefundClaim: text.includes("12,499"),
  notGarbled: !/NaN|undefined|\[object Object\]/.test(text),
  bytes: bytes.length,
};

console.log(JSON.stringify(checks, null, 2));

const failures = Object.entries(checks).filter(([key, value]) => {
  if (key === "pageObjects" || key === "objectCount" || key === "endObjectCount") {
    return typeof value !== "number" || value === 0;
  }
  if (key === "bytes") return typeof value !== "number" || value < 2000;
  return value === false;
});

if (checks.objectCount !== checks.endObjectCount) {
  failures.push(["object/endobj mismatch", true]);
}
if (checks.pageObjects < 1) failures.push(["no pages", true]);

if (failures.length > 0) {
  console.error("PDF smoke FAILED:", failures.map(([key]) => key).join(", "));
  process.exit(1);
}

console.log(`PDF smoke OK: ${checks.pageObjects} page(s), ${checks.bytes} bytes.`);
