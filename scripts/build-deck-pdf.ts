/**
 * Builds `docs/NyayaMitra-Pitch-Deck.pdf` from `docs/PITCH_DECK.md`.
 *
 * One source of truth for the deck text, a deterministic 16:9 dark PDF for the
 * submission upload. No third-party PDF library and no external assets, so the
 * output is small, reproducible and safe to commit.
 *
 *   bun run deck:pdf
 */

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const PAGE_W = 960;
const PAGE_H = 540;
const MARGIN = 72;
const OUT = resolve(process.cwd(), "docs/NyayaMitra-Pitch-Deck.pdf");
const SOURCE = resolve(process.cwd(), "docs/PITCH_DECK.md");

const BG = "0.043 0.067 0.129"; // #0B1120
const PANEL = "0.059 0.090 0.165"; // #0F172A
const GOLD = "0.961 0.620 0.043"; // #F59E0B
const ASH = "0.957 0.949 0.925"; // #F4F2EC
const DIM = "0.718 0.706 0.671";

type BlockKind = "subhead" | "para" | "bullet";

interface Block {
  kind: BlockKind;
  text: string;
}

interface Slide {
  title: string;
  blocks: Block[];
}

function toAscii(value: string): string {
  return value
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\u20B9/g, "Rs ")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\u2022/g, "-")
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "");
}

function escapePdf(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function parseDeck(markdown: string): Slide[] {
  const slides: Slide[] = [];
  let current: Slide | null = null;

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    const slideMatch = line.match(/^##\s+Slide\s+\d+\s*[-\u2014]\s*(.+)$/);
    if (slideMatch?.[1]) {
      current = { title: toAscii(slideMatch[1]).trim(), blocks: [] };
      slides.push(current);
      continue;
    }
    if (line.startsWith("## ")) {
      current = null; // sources section: not part of the PDF
      continue;
    }
    if (!current) continue;
    if (!line.trim()) continue;
    if (line.startsWith(">")) continue; // speaker notes
    if (line.startsWith("### ")) {
      current.blocks.push({ kind: "subhead", text: toAscii(line.slice(4)).trim() });
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      current.blocks.push({ kind: "bullet", text: toAscii(line.replace(/^[-*]\s+/, "")).trim() });
      continue;
    }
    if (line.startsWith("#") || line.startsWith("|") || /^[-]{3,}$/.test(line)) continue;
    current.blocks.push({ kind: "para", text: toAscii(line).trim() });
  }

  return slides.filter((slide) => slide.title.length > 0);
}

function charWidth(size: number, bold: boolean): number {
  return size * (bold ? 0.56 : 0.51);
}

function wrap(text: string, size: number, bold: boolean, width: number): string[] {
  const maxChars = Math.max(18, Math.floor(width / charWidth(size, bold)));
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    if (word.length > maxChars) {
      let rest = word;
      while (rest.length > maxChars) {
        lines.push(rest.slice(0, maxChars));
        rest = rest.slice(maxChars);
      }
      current = rest;
    } else {
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface BodyLine {
  text: string;
  size: number;
  bold: boolean;
  color: string;
  x: number;
  leading: number;
  gapAfter: number;
}

function layoutBody(blocks: Block[], width: number, scale: number): BodyLine[] {
  const out: BodyLine[] = [];

  for (const block of blocks) {
    if (block.kind === "subhead") {
      const size = 11;
      for (const text of wrap(block.text, size, true, width)) {
        out.push({ text, size, bold: true, color: GOLD, x: MARGIN, leading: 15, gapAfter: 0 });
      }
      out.push({ text: "", size, bold: false, color: DIM, x: MARGIN, leading: 0, gapAfter: 7 });
      continue;
    }

    if (block.kind === "para") {
      const size = 14 * scale;
      for (const text of wrap(block.text, size, false, width)) {
        out.push({ text, size, bold: false, color: ASH, x: MARGIN, leading: size * 1.42, gapAfter: 0 });
      }
      out.push({ text: "", size, bold: false, color: DIM, x: MARGIN, leading: 0, gapAfter: 7 });
      continue;
    }

    const size = 13 * scale;
    const bulletWidth = width - 16;
    const lines = wrap(block.text, size, false, bulletWidth);
    lines.forEach((text, index) => {
      out.push({
        text: index === 0 ? `-  ${text}` : `   ${text}`,
        size,
        bold: false,
        color: ASH,
        x: MARGIN + 10,
        leading: size * 1.42,
        gapAfter: 0,
      });
    });
    out.push({ text: "", size, bold: false, color: DIM, x: MARGIN, leading: 0, gapAfter: 5 });
  }

  return out;
}

function bodyHeight(lines: BodyLine[]): number {
  return lines.reduce((sum, line) => sum + (line.leading || 0) + line.gapAfter, 0);
}

function textOps(
  text: string,
  font: "F1" | "F2",
  size: number,
  color: string,
  x: number,
  y: number,
): string {
  if (!text) return "";
  return `BT /${font} ${size.toFixed(2)} Tf ${color} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(
    2,
  )} Tm (${escapePdf(text)}) Tj ET`;
}

function discOps(cx: number, cy: number, r: number, color: string): string {
  const k = 0.5522847498 * r;
  return [
    `${color} rg`,
    `${(cx + r).toFixed(2)} ${cy.toFixed(2)} m`,
    `${(cx + r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx + k).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c`,
    `${(cx - k).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c`,
    `${(cx - r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx - k).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c`,
    `${(cx + k).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c`,
    "h f",
  ].join(" ");
}

function circleOps(cx: number, cy: number, r: number, color: string, width: number): string {
  const k = 0.5522847498 * r;
  return [
    `${color} RG ${width} w`,
    `${(cx + r).toFixed(2)} ${cy.toFixed(2)} m`,
    `${(cx + r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx + k).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c`,
    `${(cx - k).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c`,
    `${(cx - r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx - k).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c`,
    `${(cx + k).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c`,
    "h S",
  ].join(" ");
}

function renderSlide(slide: Slide, index: number, total: number): string {
  const ops: string[] = [];
  const isTitleSlide = index === 0;

  ops.push(`${BG} rg 0 0 ${PAGE_W} ${PAGE_H} re f`);
  ops.push(`${GOLD} rg 0 0 6 ${PAGE_H} re f`);

  ops.push("BT /F2 9 Tf " + GOLD + " rg 2 Tc 1 0 0 1 " + MARGIN + " 494 Tm (" +
    escapePdf("NYAYAMITRA AI   /   BUILD FOR BHARAT 2026") + ") Tj 0 Tc ET");

  const contentWidth = isTitleSlide ? PAGE_W - MARGIN * 2 - 336 : PAGE_W - MARGIN * 2;
  const titleSize = isTitleSlide ? 38 : 29;
  const titleLines = wrap(slide.title, titleSize, true, contentWidth);
  let y = 444;

  for (const line of titleLines) {
    ops.push(textOps(line, "F2", titleSize, ASH, MARGIN, y));
    y -= titleSize * 1.25;
  }

  const ruleY = y + 8;
  ops.push(`${GOLD} RG 1.2 w ${MARGIN} ${ruleY.toFixed(2)} m ${MARGIN + 96} ${ruleY.toFixed(
    2,
  )} l S`);

  const bodyTop = ruleY - 24;
  const bodyBottom = 64;
  const available = bodyTop - bodyBottom;
  const scales = [1, 0.95, 0.9, 0.86, 0.82, 0.78, 0.74, 0.7];
  let lines = layoutBody(slide.blocks, contentWidth, 1);
  for (const candidate of scales) {
    lines = layoutBody(slide.blocks, contentWidth, candidate);
    if (bodyHeight(lines) <= available) break;
  }

  if (bodyHeight(lines) > available) {
    console.error(
      `Slide ${index + 1} overflows even at the smallest scale ` +
        `(${Math.round(bodyHeight(lines))}pt of ${Math.round(available)}pt available).`,
    );
    process.exit(1);
  }

  let cursor = bodyTop;
  for (const line of lines) {
    if (line.text) {
      cursor -= line.leading;
      ops.push(textOps(line.text, line.bold ? "F2" : "F1", line.size, line.color, line.x, cursor));
    }
    cursor -= line.gapAfter;
  }

  if (isTitleSlide) {
    ops.push(circleOps(770, 270, 196, GOLD, 0.4));
    ops.push(circleOps(770, 270, 148, GOLD, 1.6));
    ops.push(circleOps(770, 270, 112, GOLD, 0.7));
    ops.push(discOps(770, 270, 34, GOLD));
    ops.push(discOps(770, 270, 18, BG));
  }

  ops.push(`${GOLD} RG 0.4 w ${MARGIN} 52 m ${PAGE_W - MARGIN} 52 l S`);
  ops.push(
    textOps(
      "Self-help legal information, not legal advice. No advocate-client relationship.",
      "F1",
      8,
      DIM,
      MARGIN,
      34,
    ),
  );
  ops.push(
    textOps(
      `0${index + 1} / 0${total}`,
      "F2",
      8,
      GOLD,
      PAGE_W - MARGIN - 34,
      34,
    ),
  );

  return ops.filter(Boolean).join("\n");
}

function buildPdf(slides: Slide[]): Uint8Array {
  const chunks: Uint8Array[] = [];
  let total = 0;
  const offsets: number[] = [0];

  const push = (value: string) => {
    const bytes = new TextEncoder().encode(value);
    chunks.push(bytes);
    total += bytes.length;
  };

  push("%PDF-1.7\n");

  const obj = (id: number, body: string) => {
    offsets[id] = total;
    push(`${id} 0 obj\n${body}\nendobj\n`);
  };

  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  const pageIds = slides.map((_, index) => 6 + index * 2);
  obj(
    2,
    `<< /Type /Pages /Count ${slides.length} /Kids [${pageIds
      .map((id) => `${id} 0 R`)
      .join(" ")}] >>`,
  );
  obj(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  obj(
    4,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  );
  obj(
    5,
    "<< /Title (NyayaMitra AI - Pitch Deck) /Author (NyayaMitra AI) /Subject (Voice-first consumer redressal for India) /Creator (NyayaMitra AI deck builder) /Producer (NyayaMitra AI) >>",
  );

  slides.forEach((slide, index) => {
    const pageId = 6 + index * 2;
    const contentId = pageId + 1;
    const content = renderSlide(slide, index, slides.length);
    const length = new TextEncoder().encode(content).length;

    obj(
      pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    offsets[contentId] = total;
    push(`${contentId} 0 obj\n<< /Length ${length} >>\nstream\n`);
    push(content);
    push("\nendstream\nendobj\n");
  });

  const objectCount = 6 + slides.length * 2;
  const xrefStart = total;
  push(`xref\n0 ${objectCount}\n`);
  push("0000000000 65535 f \n");
  for (let id = 1; id < objectCount; id += 1) {
    push(`${(offsets[id] ?? 0).toString().padStart(10, "0")} 00000 n \n`);
  }
  push(
    `trailer\n<< /Size ${objectCount} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`,
  );

  const output = new Uint8Array(total);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

const markdown = readFileSync(SOURCE, "utf8");
const slides = parseDeck(markdown);

if (slides.length < 6) {
  console.error(`Deck parse produced only ${slides.length} slides; expected at least 6.`);
  process.exit(1);
}

const bytes = buildPdf(slides);
writeFileSync(OUT, bytes);

const latin = new TextDecoder("latin1").decode(bytes);
const pageCount = (latin.match(/\/Type \/Page\b/g) ?? []).length;
const checks = {
  header: latin.startsWith("%PDF-1.7"),
  eof: latin.trimEnd().endsWith("%%EOF"),
  pageCount,
  slideCount: slides.length,
  underTenMegabytes: bytes.length < 10 * 1024 * 1024,
  citesDpdp: latin.includes("DPDP Act 2023"),
  citesCpa: latin.includes("Consumer Protection Act 2019"),
  hasGtm: latin.includes("Go to market"),
  noGarbledText: !/NaN|undefined|\[object Object\]/.test(latin),
};

console.log(JSON.stringify({ ...checks, bytes: bytes.length }, null, 2));

const failed =
  !checks.header ||
  !checks.eof ||
  checks.pageCount !== checks.slideCount ||
  !checks.underTenMegabytes ||
  !checks.citesDpdp ||
  !checks.citesCpa ||
  !checks.hasGtm ||
  !checks.noGarbledText;

if (failed) {
  console.error("Deck PDF build FAILED.");
  process.exit(1);
}

console.log(
  `Deck PDF OK: ${checks.pageCount} pages, ${(bytes.length / 1024).toFixed(1)} KB -> docs/NyayaMitra-Pitch-Deck.pdf`,
);
