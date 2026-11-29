/** Shared vocabulary for NyayaMitra AI. */

export type LanguageCode = "en" | "hi" | "ml" | "ta" | "te";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  native: string;
  /** BCP-47 tag handed to the Web Speech API. */
  speechLocale: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", native: "English", speechLocale: "en-IN" },
  { code: "hi", label: "Hindi", native: "हिन्दी", speechLocale: "hi-IN" },
  { code: "ml", label: "Malayalam", native: "മലയാളം", speechLocale: "ml-IN" },
  { code: "ta", label: "Tamil", native: "தமிழ்", speechLocale: "ta-IN" },
  { code: "te", label: "Telugu", native: "తెలుగు", speechLocale: "te-IN" },
];

export type GrievanceCategory =
  | "ecommerce_non_delivery"
  | "fraud_personation"
  | "misleading_advertisement"
  | "deficient_service"
  | "unfair_contract"
  | "product_liability"
  | "general_deficiency";

export interface StatuteRef {
  /** Short stable identifier used by both the UI and the Django engine. */
  key: string;
  act: string;
  section: string;
  title: string;
  relevance: string;
}

export interface ForumRef {
  label: string;
  detail: string;
  url?: string;
  phone?: string;
}

export interface RuleMapping {
  category: GrievanceCategory;
  label: string;
  plainSummary: string;
  statutes: StatuteRef[];
  reliefs: string[];
  forums: ForumRef[];
  nextSteps: string[];
}

export interface EvidenceItem {
  id: string;
  name: string;
  size: number;
  type: string;
  sha256: string;
  /** ISO timestamp of hashing, generated on-device. */
  hashedAt: string;
  lastModified: number;
}

export interface CaseDetails {
  claimantName: string;
  claimantAddress: string;
  claimantPhone: string;
  claimantEmail: string;
  oppositeParty: string;
  oppositePartyAddress: string;
  /** Optional WhatsApp number for a direct dispatch of the notice summary. */
  oppositePartyPhone: string;
  amountClaimed: string;
  transactionDate: string;
  description: string;
  desiredResolution: string;
}

export interface NoticeSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GeneratedNotice {
  title: string;
  subject: string;
  reference: string;
  generatedAt: string;
  language: LanguageCode;
  category: GrievanceCategory;
  sections: NoticeSection[];
  evidenceManifestDigest: string;
  disclaimer: string;
  wordCount: number;
  nchDraft: {
    fields: Array<{ label: string; value: string }>;
    narrative: string[];
  };
}

export interface ConsentState {
  version: string;
  grantedAt: string;
  purposes: {
    transcription: boolean;
    statutoryMapping: boolean;
    localDraftStorage: boolean;
  };
  language: LanguageCode;
}

export const CONSENT_VERSION = "dpdp-v1.0";
