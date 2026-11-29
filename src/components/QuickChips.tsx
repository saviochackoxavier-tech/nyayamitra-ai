"use client";

import type { GrievanceCategory } from "@/lib/types";

export interface QuickChipSelection {
  text: string;
  category: GrievanceCategory;
  transactionDate: string;
}

interface Props {
  onSelect: (selection: QuickChipSelection) => void;
  disabled?: boolean;
}

/**
 * Editable starting points, not fabricated facts. Every chip fills the same
 * transcript field the microphone writes to, so the deterministic classifier
 * runs on exactly the text the user can see and correct.
 */
const CHIPS: Array<{
  id: string;
  label: string;
  category: GrievanceCategory;
  text: string;
  transactionDate: string;
}> = [
  {
    id: "ecommerce",
    label: "Fake e-commerce delivery / Empty box",
    category: "ecommerce_non_delivery",
    transactionDate: "2025-11-03",
    text:
      "On 3 November 2025 I paid Rs 12,499 to QuickBuy Marketplace for a washing machine (order QB-1187). The courier delivered an empty box. The seller has refused a refund after three emails.",
  },
  {
    id: "upi",
    label: "Unauthorized bank deduction / UPI scam",
    category: "fraud_personation",
    transactionDate: "2025-11-03",
    text:
      "On 3 November 2025 my bank account was debited Rs 4,999 through an unauthorized UPI transaction. I did not approve it or share my OTP. The bank has not reversed the debit and the transaction looks like fraud.",
  },
  {
    id: "defective",
    label: "Defective product & refund refused",
    category: "product_liability",
    transactionDate: "2025-11-03",
    text:
      "On 3 November 2025 I bought a washing machine for Rs 12,499. It arrived damaged and is still defective; the warranty repair failed and the seller refused a refund.",
  },
];

export function QuickChips({ onSelect, disabled = false }: Props) {
  return (
    <section
      aria-labelledby="quick-start-heading"
      className="glass p-4"
      data-testid="quick-chips"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="eyebrow">Quick start</p>
          <h2 id="quick-start-heading" className="mt-1 text-sm font-semibold text-ash">
            Start with a common grievance
          </h2>
        </div>
        <span className="chip">Editable sample</span>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {CHIPS.map((chip) => (
          <button
            key={chip.id}
            type="button"
            disabled={disabled}
            data-testid={`quick-chip-${chip.id}`}
            onClick={() =>
              onSelect({
                text: chip.text,
                category: chip.category,
                transactionDate: chip.transactionDate,
              })
            }
            className="group flex min-h-[44px] w-full items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-left transition hover:border-saffron/50 hover:bg-saffron/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-saffron disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span
              aria-hidden="true"
              className="mt-0.5 font-mono text-[11px] text-saffron-300 transition group-hover:text-gold-soft"
            >
              →
            </span>
            <span className="min-w-0 text-[12px] leading-snug text-ash-dim group-hover:text-ash">
              {chip.label}
            </span>
          </button>
        ))}
      </div>

      <p id="quick-start-note" className="mt-2 text-[11px] leading-relaxed text-ash-dim">
        Fills the transcript with an editable example and selects its statutory
        category. Replace the names, dates and amounts with your own facts before
        sending anything.
      </p>
    </section>
  );
}
