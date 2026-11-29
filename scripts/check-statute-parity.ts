/**
 * Statute registry parity check.
 *
 * The frontend and Django engine each carry the closed registry. This script
 * fails if their key sets or section strings drift, which is the only way a
 * hallucinated or stale section could reach a generated notice.
 *
 *   bun scripts/check-statute-parity.ts
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { STATUTE_REGISTRY } from "../src/lib/statutes";

const pythonPath = resolve(process.cwd(), "backend/engine/statutes.py");
const source = readFileSync(pythonPath, "utf8");

const start = source.indexOf("STATUTE_REGISTRY");
const end = source.indexOf("REDRESS_CHANNELS");
if (start === -1 || end === -1) {
  console.error("Could not locate STATUTE_REGISTRY in the Django engine.");
  process.exit(1);
}

const block = source.slice(start, end);
const entryPattern =
  /"(\w+)": Statute\(\s*([A-Za-z_]+|"[^"]*")\s*,\s*"([^"]+)"/g;

const pythonEntries = new Map<string, string>();
for (const match of block.matchAll(entryPattern)) {
  const [, key, , section] = match;
  if (key && section) pythonEntries.set(key, section);
}

const tsEntries = new Map<string, string>(
  Object.entries(STATUTE_REGISTRY).map(([key, statute]) => [key, statute.section]),
);

const problems: string[] = [];

for (const [key, section] of tsEntries) {
  if (!pythonEntries.has(key)) {
    problems.push(`missing in Django engine: ${key} (${section})`);
    continue;
  }
  if (pythonEntries.get(key) !== section) {
    problems.push(
      `section mismatch for ${key}: TS ${section} vs Python ${pythonEntries.get(key)}`,
    );
  }
}

for (const key of pythonEntries.keys()) {
  if (!tsEntries.has(key)) problems.push(`missing in frontend registry: ${key}`);
}

if (problems.length > 0) {
  console.error("Statute registry parity FAILED:");
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(
  `Statute registry parity OK: ${tsEntries.size} provisions identical in TypeScript and Python.`,
);
