/**
 * Local-only persistence and erasure (DPDP Act 2023 s. 12).
 *
 * Everything this module writes stays in the browser. There is no account, no
 * server-side case store and no analytics endpoint. `wipeLocalData()` removes
 * every key this app owns, plus its service-worker caches.
 */

import type { CaseDetails, ConsentState, EvidenceItem } from "./types";

const PREFIX = "nyayamitra.";

export const STORAGE_KEYS = {
  consent: `${PREFIX}consent.v1`,
  draft: `${PREFIX}draft.v1`,
  evidenceIndex: `${PREFIX}evidence-index.v1`,
  language: `${PREFIX}language.v1`,
  dispatch: `${PREFIX}dispatch.v1`,
} as const;

function storageAvailable(): boolean {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
}

export function readJSON<T>(key: string, fallback: T): T {
  if (!storageAvailable()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown): void {
  if (!storageAvailable()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded or private mode: the app must keep working in memory.
  }
}

export function clearKey(key: string): void {
  if (!storageAvailable()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* no-op */
  }
}

export interface PurgeReport {
  keysRemoved: number;
  cachesRemoved: number;
}

/** One-click right to erasure. Also clears cache storage used by the PWA. */
export async function wipeLocalData(): Promise<PurgeReport> {
  const report: PurgeReport = { keysRemoved: 0, cachesRemoved: 0 };

  if (storageAvailable()) {
    try {
      const keys: string[] = [];
      for (let index = 0; index < window.localStorage.length; index += 1) {
        const key = window.localStorage.key(index);
        if (key && key.startsWith(PREFIX)) keys.push(key);
      }
      for (const key of keys) {
        window.localStorage.removeItem(key);
        report.keysRemoved += 1;
      }
      window.sessionStorage.clear();
    } catch {
      /* storage may be unavailable in hardened browsers */
    }
  }

  if (typeof window !== "undefined" && "caches" in window) {
    try {
      const names = await window.caches.keys();
      await Promise.all(names.map((name) => window.caches.delete(name)));
      report.cachesRemoved = names.length;
    } catch {
      /* cache API can be blocked; erasure of storage already happened */
    }
  }

  return report;
}

export function saveConsent(consent: ConsentState): void {
  writeJSON(STORAGE_KEYS.consent, consent);
}

export function loadConsent(): ConsentState | null {
  const value = readJSON<ConsentState | null>(STORAGE_KEYS.consent, null);
  if (!value || typeof value !== "object") return null;
  return value;
}

export function saveDraft(details: CaseDetails): void {
  writeJSON(STORAGE_KEYS.draft, details);
}

export function loadDraft(): CaseDetails | null {
  return readJSON<CaseDetails | null>(STORAGE_KEYS.draft, null);
}

/** Only metadata is persisted; File handles never leave the tab's memory. */
export function saveEvidenceIndex(items: EvidenceItem[]): void {
  writeJSON(
    STORAGE_KEYS.evidenceIndex,
    items.map(({ id, name, size, type, sha256, hashedAt, lastModified }) => ({
      id,
      name,
      size,
      type,
      sha256,
      hashedAt,
      lastModified,
    })),
  );
}

export function loadEvidenceIndex(): EvidenceItem[] {
  const value = readJSON<EvidenceItem[]>(STORAGE_KEYS.evidenceIndex, []);
  return Array.isArray(value) ? value : [];
}
