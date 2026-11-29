"use client";

import { useEffect, useState } from "react";
import type { Dict } from "@/lib/i18n";
import { CONFIG_NOTICE_KEY, isKeyless } from "@/lib/config";

/**
 * Keyless-boot fallback.
 *
 * With no `.env`, the app used to render no indication of why the optional
 * server check was absent. This banner makes the state explicit and never
 * blocks the workspace: drafting, hashing and PDF export stay available.
 *
 * It is intentionally dismissed per session, not forever, so an operator who
 * forgot to configure the engine sees the reminder again next time.
 */
export function ConfigNotice({ dict }: { dict: Dict }) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(CONFIG_NOTICE_KEY) === "1") {
        setDismissed(true);
      }
    } catch {
      // Storage blocked: keep showing the notice, never throw during boot.
    }
  }, []);

  if (!isKeyless() || dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(CONFIG_NOTICE_KEY, "1");
    } catch {
      /* non-fatal */
    }
  };

  return (
    <div
      data-testid="config-notice"
      role="region"
      aria-label={dict.configTitle}
      className="border-b border-saffron/25 bg-saffron/[0.07]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-3 sm:px-6 lg:px-8">
        <span className="chip shrink-0 border-saffron/50 text-saffron-300">
          Local mode
        </span>
        <p className="min-w-0 text-[12px] leading-relaxed">
          <strong className="font-semibold text-saffron-300">
            {dict.configTitle}.
          </strong>{" "}
          <span className="text-ash-dim">{dict.configBody}</span>
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="btn-quiet shrink-0 self-end sm:ml-auto sm:self-auto"
        >
          {dict.configDismiss}
        </button>
      </div>
    </div>
  );
}
