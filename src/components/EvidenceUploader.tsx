"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { EvidenceItem } from "@/lib/types";
import type { Dict } from "@/lib/i18n";
import {
  ACCEPTED_EVIDENCE_TYPES,
  MAX_EVIDENCE_BYTES,
  MAX_EVIDENCE_FILES,
  formatBytes,
  hashFile,
  isAcceptedEvidence,
} from "@/lib/hash";

interface Props {
  dict: Dict;
  items: EvidenceItem[];
  onChange: (items: EvidenceItem[]) => void;
  manifestDigest: string;
  resetSignal: number;
  onToast: (message: string) => void;
}

type CheckState = "verified" | "tampered" | "unavailable";

const CHECK_LABEL: Record<CheckState, string> = {
  verified: "Verified — matches the recorded digest",
  tampered: "Changed since hashing — do not rely on the earlier digest",
  unavailable: "Original file not retained in this session; re-add it to verify",
};

export function EvidenceUploader({
  dict,
  items,
  onChange,
  manifestDigest,
  resetSignal,
  onToast,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [errors, setErrors] = useState<string[]>([]);
  const [checks, setChecks] = useState<Record<string, CheckState>>({});
  const [verifying, setVerifying] = useState(false);
  const filesRef = useRef<Map<string, File>>(new Map());
  const inputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    filesRef.current.clear();
    setChecks({});
    setErrors([]);
    if (inputRef.current) inputRef.current.value = "";
  }, [resetSignal]);

  const addFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const incoming = Array.from(fileList);
      if (incoming.length === 0) return;
      const nextErrors: string[] = [];
      const accepted: File[] = [];
      const known = new Set(items.map((item) => item.sha256));

      for (const file of incoming) {
        if (items.length + accepted.length >= MAX_EVIDENCE_FILES) {
          nextErrors.push(`Limit of ${MAX_EVIDENCE_FILES} evidence files reached.`);
          break;
        }
        if (!isAcceptedEvidence(file)) {
          nextErrors.push(`${file.name}: unsupported file type.`);
          continue;
        }
        if (file.size > MAX_EVIDENCE_BYTES) {
          nextErrors.push(`${file.name}: larger than ${formatBytes(MAX_EVIDENCE_BYTES)}.`);
          continue;
        }
        accepted.push(file);
      }

      setErrors(nextErrors);
      if (accepted.length === 0) return;

      setBusy(true);
      setProgress({ done: 0, total: accepted.length });
      const nextItems = [...items];

      for (let index = 0; index < accepted.length; index += 1) {
        const file = accepted[index]!;
        try {
          const digest = await hashFile(file);
          if (known.has(digest) || nextItems.some((item) => item.sha256 === digest)) {
            nextErrors.push(`${file.name}: already indexed (identical SHA-256).`);
            continue;
          }
          known.add(digest);
          const item: EvidenceItem = {
            id:
              typeof crypto !== "undefined" && "randomUUID" in crypto
                ? crypto.randomUUID()
                : `ev-${Date.now()}-${index}`,
            name: file.name.slice(0, 200),
            size: file.size,
            type: file.type || "application/octet-stream",
            sha256: digest,
            hashedAt: new Date().toISOString(),
            lastModified: file.lastModified,
          };
          filesRef.current.set(item.id, file);
          nextItems.push(item);
          setChecks((previous) => ({ ...previous, [item.id]: "verified" }));
        } catch (error) {
          nextErrors.push(
            `${file.name}: ${error instanceof Error ? error.message : "hashing failed"}`,
          );
        }
        setProgress({ done: index + 1, total: accepted.length });
      }

      setErrors([...nextErrors]);
      onChange(nextItems);
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
      if (nextItems.length > items.length) {
        onToast("Evidence hashed on this device. Nothing was uploaded.");
      }
    },
    [items, onChange, onToast],
  );

  const remove = (id: string) => {
    filesRef.current.delete(id);
    setChecks((previous) => {
      const copy = { ...previous };
      delete copy[id];
      return copy;
    });
    onChange(items.filter((item) => item.id !== id));
  };

  const verifyAll = async () => {
    setVerifying(true);
    const results: Record<string, CheckState> = {};
    for (const item of items) {
      const file = filesRef.current.get(item.id);
      if (!file) {
        results[item.id] = "unavailable";
        continue;
      }
      try {
        const digest = await hashFile(file);
        results[item.id] = digest === item.sha256 ? "verified" : "tampered";
      } catch {
        results[item.id] = "unavailable";
      }
    }
    setChecks(results);
    setVerifying(false);
    onToast("Integrity re-check complete.");
  };

  return (
    <section aria-labelledby="evidence-heading" className="glass p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">02 · {dict.evidenceTitle}</p>
          <h2 id="evidence-heading" className="mt-2 text-xl text-ash sm:text-2xl">
            {dict.evidenceTitle}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ash-dim">
            {dict.evidenceBody}
          </p>
        </div>
        <span className="chip">SHA-256 · Web Crypto</span>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void addFiles(event.dataTransfer.files);
        }}
        className={`mt-4 rounded-2xl border border-dashed p-4 text-center transition ${
          dragging
            ? "border-saffron/70 bg-saffron/[0.08]"
            : "border-white/15 bg-white/[0.015]"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          className="mx-auto h-9 w-9 text-saffron-300"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M24 32V12M16 20l8-8 8 8" />
          <path d="M10 30v6a4 4 0 0 0 4 4h20a4 4 0 0 0 4-4v-6" />
        </svg>
        <label
          htmlFor="evidence-input"
          className="mt-2 block cursor-pointer text-sm font-medium text-ash"
        >
          {dict.dropLabel}
        </label>
        <input
          ref={inputRef}
          id="evidence-input"
          type="file"
          multiple
          accept={ACCEPTED_EVIDENCE_TYPES}
          className="sr-only"
          onChange={(event) => {
            if (event.target.files) void addFiles(event.target.files);
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="btn-ghost mt-3 text-xs"
        >
          Browse files
        </button>
        <p className="mt-2 text-[11px] text-ash-dim">
          Photos, PDFs, invoices, call recordings or screenshots · up to{" "}
          {MAX_EVIDENCE_FILES} files, {formatBytes(MAX_EVIDENCE_BYTES)} each · hashed locally
        </p>
      </div>

      {busy ? (
        <div className="mt-3" role="status" aria-live="polite">
          <p className="text-xs text-ash-dim">
            Hashing {progress.done}/{progress.total}…
          </p>
          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-saffron transition-all"
              style={{
                width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      ) : null}

      {errors.length > 0 ? (
        <ul className="mt-3 space-y-1" role="alert">
          {errors.slice(0, 4).map((error) => (
            <li key={error} className="text-xs text-verdict-deny">
              {error}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ash-dim">
            Indexed evidence ({items.length})
          </h3>
          {items.length > 0 ? (
            <button
              type="button"
              onClick={() => void verifyAll()}
              disabled={verifying}
              className="btn-quiet"
            >
              {verifying ? "Verifying…" : "Verify integrity"}
            </button>
          ) : null}
        </div>

        {items.length === 0 ? (
          <p className="mt-2 rounded-xl border hairline bg-white/[0.02] p-3 text-xs text-ash-dim">
            {dict.noEvidence}
          </p>
        ) : (
          <motion.ul layout={!reduceMotion} className="mt-2 space-y-2">
            {items.map((item) => {
              const state = checks[item.id];
              return (
                <motion.li
                  key={item.id}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border hairline bg-white/[0.02] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ash" title={item.name}>
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ash-dim">
                        {formatBytes(item.size)} · {item.type || "binary"} ·{" "}
                        {new Date(item.hashedAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="btn-quiet shrink-0 text-verdict-deny"
                      aria-label={`Remove ${item.name}`}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <code
                      className="min-w-0 flex-1 truncate rounded-md bg-obsidian px-2 py-1 font-mono text-[11px] text-gold-soft"
                      title={item.sha256}
                    >
                      {item.sha256}
                    </code>
                    <button
                      type="button"
                      className="btn-quiet shrink-0"
                      onClick={() => {
                        void navigator.clipboard
                          .writeText(item.sha256)
                          .then(() => onToast("SHA-256 digest copied."))
                          .catch(() => onToast("Copy failed — select the digest manually."));
                      }}
                    >
                      Copy
                    </button>
                  </div>
                  {state ? (
                    <p
                      className={`mt-1.5 text-[11px] ${
                        state === "verified"
                          ? "text-verdict-allow"
                          : state === "tampered"
                            ? "text-verdict-deny"
                            : "text-ash-dim"
                      }`}
                    >
                      {CHECK_LABEL[state]}
                    </p>
                  ) : null}
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </div>

      <div className="mt-4 rounded-xl border border-gold/25 bg-gold/[0.05] p-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold-soft">
          {dict.manifestLabel}
        </p>
        <p
          data-testid="manifest-digest"
          aria-live="polite"
          className="mt-1 break-all font-mono text-[11px] leading-relaxed text-ash-dim"
        >
          {manifestDigest || "Computed once at least one item is indexed."}
        </p>
        <p
          data-testid="manifest-status"
          className="mt-1 text-[11px] leading-relaxed text-ash-dim"
        >
          {manifestDigest
            ? "Section VII of the notice cites this digest. It changes if you add or remove an item."
            : items.length > 0
              ? "Computing the manifest digest for Section VII…"
              : "Section VII stays blank until evidence is indexed."}
        </p>
        {manifestDigest ? (
          <button
            type="button"
            className="btn-quiet mt-1.5 px-0 text-saffron-300"
            onClick={() => {
              void navigator.clipboard
                .writeText(manifestDigest)
                .then(() => onToast("Manifest digest copied."))
                .catch(() => onToast("Copy failed."));
            }}
          >
            Copy manifest digest
          </button>
        ) : null}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-ash-dim">
        No upload endpoint exists in this application. Hashes prove that the file you
        present later is byte-identical to the file you held today; keep your original
        files, because only the digest — never the file — is stored.
      </p>
    </section>
  );
}
