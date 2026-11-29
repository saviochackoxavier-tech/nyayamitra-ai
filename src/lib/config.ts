/**
 * Runtime capability probe.
 *
 * NyayaMitra needs **no secret key** to run. The only optional integration is
 * the server-side statutory engine, addressed by `NEXT_PUBLIC_API_BASE_URL`
 * (a public origin, never a secret). Everything else — statutory mapping,
 * SHA-256 sealing, notice and NCH drafting, PDF export — is local.
 *
 * When that origin is unset the app must not crash or hide its capabilities: it
 * renders a local-mode notice instead (`src/components/ConfigNotice.tsx`).
 */

export interface StatutoryEngineConfig {
  configured: boolean;
  origin: string | null;
}

function trimTrailingSlashes(value: string): string {
  return value.replace(/\/+$/, "");
}

/** Returns the configured engine origin, or null when absent/invalid. */
export function statutoryEngineOrigin(): string | null {
  const raw = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return trimTrailingSlashes(url.origin);
  } catch {
    return null;
  }
}

export function statutoryEngine(): StatutoryEngineConfig {
  const origin = statutoryEngineOrigin();
  return { configured: origin !== null, origin };
}

/**
 * True when the deployment is running entirely on-device. This is the normal,
 * fully functional state — not an error.
 */
export function isKeyless(): boolean {
  return statutoryEngineOrigin() === null;
}

/** Voice input uses the browser's own engine, which requires no key. */
export const speechCapability = {
  engine: "browser-web-speech",
  requiresKey: false,
} as const;

/** Session-scoped key so the notice returns in the next browser session. */
export const CONFIG_NOTICE_KEY = "nyayamitra.config-notice.dismissed";
