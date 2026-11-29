/**
 * Optional client for the Django statutory engine.
 *
 * The product is offline-first: the local rule table is authoritative for
 * drafting, and this call only lets the user confirm the mapping against the
 * server engine. No personal narrative is sent unless the user explicitly
 * presses "verify", and the request is not retained by the engine.
 */

import type { GrievanceCategory, LanguageCode, StatuteRef } from "./types";

const BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/+$/, "");

export interface EngineMapping {
  category: GrievanceCategory;
  label: string;
  plainSummary: string;
  statutes: StatuteRef[];
  reliefs: string[];
  confidence: number;
  snapshot: string;
}

export interface EngineResponse {
  engine: string;
  mapping: EngineMapping;
  jurisdiction: { commission: string; section: string; note: string };
  retention: string;
}

export function engineConfigured(): boolean {
  return BASE.length > 0;
}

export async function analyzeWithEngine(
  text: string,
  language: LanguageCode,
  category?: GrievanceCategory,
): Promise<EngineResponse | null> {
  if (!BASE) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${BASE}/api/v1/analyze/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, language, category: category ?? null }),
      signal: controller.signal,
      credentials: "omit",
      cache: "no-store",
    });
    if (!response.ok) return null;
    return (await response.json()) as EngineResponse;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
