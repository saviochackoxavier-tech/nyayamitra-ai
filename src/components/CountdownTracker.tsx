"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GeneratedNotice } from "@/lib/types";
import { formatLongDate, NOTICE_WAIT_DAYS } from "@/lib/text";
import { STORAGE_KEYS, clearKey, readJSON, writeJSON } from "@/lib/privacy";

interface Props {
  notice: GeneratedNotice;
  onToast: (message: string) => void;
}

interface DispatchRecord {
  reference: string;
  sentAt: string;
}

type StepState = "done" | "active" | "upcoming";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function toLocalISO(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Parses date-only strings as local midnight, avoiding a UTC day shift. */
function parseDate(value: string): Date | null {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    const year = Number(dateOnly[1]);
    const month = Number(dateOnly[2]);
    const day = Number(dateOnly[3]);
    const parsed = new Date(year, month - 1, day);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

function StepBadge({ state }: { state: StepState }) {
  return (
    <span
      aria-hidden="true"
      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] ${
        state === "done"
          ? "border-verdict-allow/60 bg-verdict-allow/10 text-verdict-allow"
          : state === "active"
            ? "border-saffron/70 bg-saffron/15 text-gold-soft"
            : "border-white/20 bg-white/[0.02] text-ash-dim"
      }`}
    >
      {state === "done" ? "✓" : state === "active" ? "●" : "○"}
    </span>
  );
}

function stateLabel(state: StepState): string {
  return state === "done"
    ? "Completed. "
    : state === "active"
      ? "In progress. "
      : "Not started. ";
}

export function CountdownTracker({ notice, onToast }: Props) {
  const [sentAt, setSentAt] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const record = readJSON<DispatchRecord | null>(STORAGE_KEYS.dispatch, null);
    setSentAt(record && record.reference === notice.reference ? record.sentAt : null);
  }, [notice.reference]);

  const issued = useMemo(
    () => startOfDay(parseDate(notice.generatedAt) ?? new Date()),
    [notice.generatedAt],
  );

  const base = sentAt ? startOfDay(parseDate(sentAt) ?? issued) : issued;
  const due = addDays(base, NOTICE_WAIT_DAYS);
  const today = startOfDay(new Date(now));
  const dayDiff = Math.round((due.getTime() - today.getTime()) / 86_400_000);
  const expired = dayDiff < 0;
  const daysLeft = Math.max(0, dayDiff);
  const elapsed = Math.min(
    NOTICE_WAIT_DAYS,
    Math.max(0, NOTICE_WAIT_DAYS - dayDiff),
  );

  const markSent = useCallback(() => {
    const value = toLocalISO(new Date());
    setSentAt(value);
    writeJSON(STORAGE_KEYS.dispatch, {
      reference: notice.reference,
      sentAt: value,
    } satisfies DispatchRecord);
    onToast("Dispatch recorded on this device. The 15-day response window is running.");
  }, [notice.reference, onToast]);

  const resetDispatch = useCallback(() => {
    clearKey(STORAGE_KEYS.dispatch);
    setSentAt(null);
    onToast("Dispatch date cleared on this device.");
  }, [onToast]);

  const windowState: StepState = !sentAt ? "upcoming" : expired ? "done" : "active";
  const filingState: StepState = expired ? "active" : "upcoming";

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="glass scroll-mt-24 p-4 sm:p-6"
      data-testid="countdown"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">04 · Filing timeline</p>
          <h2 id="timeline-heading" className="mt-2 text-xl text-ash sm:text-2xl">
            {NOTICE_WAIT_DAYS}-day notice window
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ash-dim">
            Track the response window printed in your notice, then file on
            e-Jagriti within the two-year limitation under s. 69.
          </p>
        </div>
        <span className="chip">{notice.reference}</span>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-gold/25 bg-gold/[0.05] p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold-soft">
            {expired ? "Window closed" : daysLeft === 0 ? "Closes today" : "Days remaining"}
          </p>
          <p
            data-testid="countdown-days"
            className="mt-1 font-display text-5xl leading-none text-gold-soft"
          >
            {daysLeft}
          </p>
          <p className="mt-1 text-xs text-ash-dim">
            of {NOTICE_WAIT_DAYS} days · closes {formatLongDate(due)}
          </p>

          <div
            role="progressbar"
            aria-label="Notice response window elapsed"
            aria-valuemin={0}
            aria-valuemax={NOTICE_WAIT_DAYS}
            aria-valuenow={elapsed}
            aria-valuetext={`${elapsed} of ${NOTICE_WAIT_DAYS} days elapsed`}
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-saffron transition-all duration-500"
              style={{ width: `${(elapsed / NOTICE_WAIT_DAYS) * 100}%` }}
            />
          </div>

          <p className="mt-2 text-[11px] leading-relaxed text-ash-dim">
            Clock starts {sentAt ? "on the date you marked dispatch" : "on the notice date"}.
            {expired ? " The window has closed; you can file now." : ""}
          </p>
        </div>

        <ol className="space-y-3">
          <li className="flex gap-3">
            <StepBadge state="done" />
            <div className="min-w-0">
              <p className="text-sm text-ash">
                <span className="sr-only">{stateLabel("done")}</span>
                Notice prepared
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ash-dim">
                {notice.reference} · {formatLongDate(issued)}
              </p>
            </div>
          </li>

          <li className="flex gap-3">
            <StepBadge state={sentAt ? "done" : "active"} />
            <div className="min-w-0">
              <p className="text-sm text-ash">
                <span className="sr-only">{stateLabel(sentAt ? "done" : "active")}</span>
                Notice sent to the seller
              </p>
              {sentAt ? (
                <p className="mt-0.5 text-xs leading-relaxed text-ash-dim">
                  Marked sent on {formatLongDate(sentAt)} ·{" "}
                  <button
                    type="button"
                    onClick={resetDispatch}
                    className="text-saffron-300 underline underline-offset-4 hover:text-saffron-400"
                  >
                    change
                  </button>
                </p>
              ) : (
                <>
                  <p className="mt-0.5 text-xs leading-relaxed text-ash-dim">
                    Send the PDF by email, post or WhatsApp, then record the date here.
                  </p>
                  <button
                    type="button"
                    onClick={markSent}
                    className="btn-ghost mt-1.5 min-h-[44px] text-xs"
                  >
                    Mark as sent today
                  </button>
                </>
              )}
            </div>
          </li>

          <li className="flex gap-3">
            <StepBadge state={windowState} />
            <div className="min-w-0">
              <p className="text-sm text-ash">
                <span className="sr-only">{stateLabel(windowState)}</span>
                {NOTICE_WAIT_DAYS}-day response window
              </p>
              <p
                data-testid="countdown-window"
                className="mt-0.5 text-xs leading-relaxed text-ash-dim"
              >
                {!sentAt
                  ? "Not started. Mark dispatch to begin the clock."
                  : expired
                    ? `Closed on ${formatLongDate(due)}. File the complaint or send a reminder.`
                    : daysLeft === 0
                      ? `Closes today, ${formatLongDate(due)}.`
                      : `${daysLeft} day(s) left, closing ${formatLongDate(due)}.`}
              </p>
            </div>
          </li>

          <li className="flex gap-3">
            <StepBadge state={filingState} />
            <div className="min-w-0">
              <p className="text-sm text-ash">
                <span className="sr-only">{stateLabel(filingState)}</span>
                File on e-Jagriti
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ash-dim">
                {expired
                  ? "The window has closed. File the complaint with the appropriate Commission."
                  : "Available at any time; waiting for a response is a practical step, not a statutory bar."}
              </p>
              <a
                href="https://e-jagriti.gov.in"
                target="_blank"
                rel="noreferrer noopener"
                className="btn-ghost mt-1.5 min-h-[44px] text-xs"
              >
                Open e-Jagriti
              </a>
            </div>
          </li>
        </ol>
      </div>

      <p className="mt-4 border-t border-white/5 pt-3 text-[11px] leading-relaxed text-ash-dim">
        Legal note: the Consumer Protection Act, 2019 does not itself prescribe a
        mandatory 15-day pre-litigation notice. This clock tracks the 15-day
        response window set in your notice. You may file on e-Jagriti at any time
        within the two-year limitation under s. 69. The dispatch date is stored on
        this device and is removed by &ldquo;Erase my data&rdquo;.
      </p>
    </section>
  );
}
