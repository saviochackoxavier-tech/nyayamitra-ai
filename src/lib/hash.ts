/**
 * SHA-256 evidence hashing with the Web Crypto API.
 *
 * Files never leave the device: the uploader reads bytes, digests them, and
 * keeps only name/size/type/digest. No audio or document is transmitted to any
 * server by this module (DPDP zero-retention posture, docs/SECURITY.md).
 */

import type { EvidenceItem } from "./types";

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

const FALLBACK_ERROR =
  "SHA-256 requires a secure context. Open NyayaMitra over https:// or on localhost.";

export async function sha256Hex(
  data: ArrayBuffer | Uint8Array | string,
): Promise<string> {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error(FALLBACK_ERROR);
  }
  const bytes =
    typeof data === "string"
      ? new TextEncoder().encode(data)
      : data instanceof Uint8Array
        ? data
        : new Uint8Array(data);
  // Copy into a fresh ArrayBuffer so detached/SharedArrayBuffer inputs never leak.
  const stable = new Uint8Array(bytes.byteLength);
  stable.set(bytes);
  const digest = await crypto.subtle.digest("SHA-256", stable.buffer);
  return toHex(digest);
}

export async function hashFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  return sha256Hex(buffer);
}

export interface HashedFile {
  item: EvidenceItem;
  file: File;
}

/**
 * Deterministic manifest digest over every indexed item, sorted by name then
 * digest, so two identical evidence sets always produce the same value.
 */
export async function computeManifestDigest(
  items: Array<Pick<EvidenceItem, "name" | "size" | "sha256">>,
): Promise<string> {
  if (items.length === 0) return "";
  const canonical = [...items]
    .sort((a, b) =>
      a.name === b.name
        ? a.sha256.localeCompare(b.sha256)
        : a.name.localeCompare(b.name),
    )
    .map((item) => `${item.name}\u001f${item.size}\u001f${item.sha256}`)
    .join("\n");
  return sha256Hex(canonical);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MAX_EVIDENCE_FILES = 20;
export const MAX_EVIDENCE_BYTES = 25 * 1024 * 1024;

/** Types a consumer actually holds: photos, PDFs, screenshots, call audio. */
export const ACCEPTED_EVIDENCE_TYPES =
  "image/png,image/jpeg,image/webp,image/heic,application/pdf,audio/mpeg,audio/wav,audio/mp4,video/mp4,text/plain";

export function isAcceptedEvidence(file: File): boolean {
  return ACCEPTED_EVIDENCE_TYPES.split(",").includes(file.type);
}
