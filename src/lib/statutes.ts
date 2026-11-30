/**
 * Deterministic statutory mapping engine (browser copy).
 *
 * Every section string below comes from STATUTE_REGISTRY. Nothing in this file
 * may contain a section number that is not present there: the backend
 * (backend/engine/statutes.py) is asserted to expose the same keys by
 * backend/engine/tests.py, so a UI/engine drift is a test failure rather than a
 * silent hallucination in a legal notice.
 *
 * Snapshot reviewed 2026-11-29 against India Code texts. This is legal
 * information tooling, not legal advice.
 */

import type {
  GrievanceCategory,
  LanguageCode,
  RuleMapping,
  StatuteRef,
} from "./types";

export const STATUTE_SNAPSHOT =
  process.env.NEXT_PUBLIC_STATUTE_SNAPSHOT ?? "2026-11-29";

export const CPA = "Consumer Protection Act, 2019";
export const IT_ACT = "Information Technology Act, 2000";
export const BNS = "Bharatiya Nyaya Sanhita, 2023";
export const DPDP = "Digital Personal Data Protection Act, 2023";
export const ECOM_RULES = "Consumer Protection (E-Commerce) Rules, 2020";

/**
 * Registry of every statutory provision this product is allowed to cite.
 * `relevance` is a plain-language note, not a quotation.
 */
export const STATUTE_REGISTRY = {
  cpaComplaint: {
    key: "cpaComplaint",
    act: CPA,
    section: "s. 2(6)",
    title: "Definition of “complaint”",
    relevance:
      "A written allegation of an unfair contract, unfair or restrictive trade practice, defective goods, deficient service, overcharging or hazardous goods.",
  },
  cpaConsumer: {
    key: "cpaConsumer",
    act: CPA,
    section: "s. 2(7)",
    title: "Definition of “consumer”",
    relevance:
      "Defines who may complain, including a person who buys goods or hires services for consideration.",
  },
  cpaDefect: {
    key: "cpaDefect",
    act: CPA,
    section: "s. 2(10)",
    title: "Definition of “defect”",
    relevance:
      "Any fault, imperfection or shortcoming in quality, quantity, potency, purity or standard of goods.",
  },
  cpaDeficiency: {
    key: "cpaDeficiency",
    act: CPA,
    section: "s. 2(11)",
    title: "Definition of “deficiency”",
    relevance:
      "Any fault, imperfection, shortcoming or inadequacy in the quality, nature or manner of performance of a service.",
  },
  cpaMisleadingAd: {
    key: "cpaMisleadingAd",
    act: CPA,
    section: "s. 2(28)",
    title: "Definition of “misleading advertisement”",
    relevance:
      "An advertisement that falsely describes a product or service, or is likely to mislead consumers about its nature, substance or quality.",
  },
  cpaProductLiability: {
    key: "cpaProductLiability",
    act: CPA,
    section: "s. 2(34)",
    title: "Definition of “product liability”",
    relevance:
      "Responsibility of a product manufacturer, seller or service provider to compensate harm caused by a defective product or deficient service.",
  },
  cpaUnfairContract: {
    key: "cpaUnfairContract",
    act: CPA,
    section: "s. 2(46)",
    title: "Definition of “unfair contract”",
    relevance:
      "A contract that causes a significant change in consumer rights, for example one-sided no-refund or unilateral variation clauses.",
  },
  cpaUtp: {
    key: "cpaUtp",
    act: CPA,
    section: "s. 2(47)",
    title: "Definition of “unfair trade practice”",
    relevance:
      "Unfair or deceptive methods used to promote goods or services, including false representations and misleading claims.",
  },
  cpaDistrictJurisdiction: {
    key: "cpaDistrictJurisdiction",
    act: CPA,
    section: "s. 34",
    title: "Jurisdiction of the District Commission",
    relevance:
      "A District Commission may entertain complaints where the value of the goods or services paid does not exceed the notified limit.",
  },
  cpaFiling: {
    key: "cpaFiling",
    act: CPA,
    section: "s. 35",
    title: "Manner in which complaint shall be made",
    relevance:
      "A complaint may be filed with a District Commission by the consumer, a registered consumer association, governments, or consumers with a common interest.",
  },
  cpaProcedure: {
    key: "cpaProcedure",
    act: CPA,
    section: "s. 38",
    title: "Procedure on admission of complaint",
    relevance:
      "Sets out how a District Commission admits, refers and decides a complaint, including evidence and laboratory reports.",
  },
  cpaReliefs: {
    key: "cpaReliefs",
    act: CPA,
    section: "s. 39",
    title: "Findings of the District Commission",
    relevance:
      "The Commission may order removal of the defect, replacement, refund with interest, compensation for loss or injury, and costs.",
  },
  cpaStateJurisdiction: {
    key: "cpaStateJurisdiction",
    act: CPA,
    section: "s. 47",
    title: "Jurisdiction of the State Commission",
    relevance:
      "Appeals and complaints above the District Commission’s notified pecuniary limit and up to the State limit.",
  },
  cpaNationalJurisdiction: {
    key: "cpaNationalJurisdiction",
    act: CPA,
    section: "s. 58",
    title: "Jurisdiction of the National Commission",
    relevance:
      "Complaints above the State Commission’s notified pecuniary limit.",
  },
  cpaLimitation: {
    key: "cpaLimitation",
    act: CPA,
    section: "s. 69",
    title: "Limitation period",
    relevance:
      "A complaint must be filed within two years of the cause of action, unless sufficient cause for delay is shown.",
  },
  cpaProductLiabilityApplication: {
    key: "cpaProductLiabilityApplication",
    act: CPA,
    section: "s. 82",
    title: "Application of the product liability chapter",
    relevance:
      "Applies to every claim for compensation for harm caused by a defective product or deficient product service.",
  },
  cpaProductLiabilityAction: {
    key: "cpaProductLiabilityAction",
    act: CPA,
    section: "s. 83",
    title: "Product liability action",
    relevance:
      "A product liability action may be brought against a manufacturer, service provider or seller for harm caused by a defective product.",
  },
  cpaManufacturerLiability: {
    key: "cpaManufacturerLiability",
    act: CPA,
    section: "s. 84",
    title: "Liability of product manufacturer",
    relevance:
      "Liability where the product has a manufacturing or design defect, deviates from specifications, breaches an express warranty, or lacks adequate instructions or warnings.",
  },
  cpaServiceProviderLiability: {
    key: "cpaServiceProviderLiability",
    act: CPA,
    section: "s. 85",
    title: "Liability of product service provider",
    relevance:
      "Liability where a service was faulty, deficient or inadequate, or where negligence or withholding of information caused harm.",
  },
  cpaSellerLiability: {
    key: "cpaSellerLiability",
    act: CPA,
    section: "s. 86",
    title: "Liability of product sellers",
    relevance:
      "Liability of a seller who alters or fails to exercise reasonable care, or fails to warn of a known defect.",
  },
  cpaProductLiabilityExceptions: {
    key: "cpaProductLiabilityExceptions",
    act: CPA,
    section: "s. 87",
    title: "Exceptions to product liability action",
    relevance:
      "Lists the limited defences available in a product liability action.",
  },
  cpaMisleadingAdPenalty: {
    key: "cpaMisleadingAdPenalty",
    act: CPA,
    section: "s. 89",
    title: "Punishment for false or misleading advertisement",
    relevance:
      "Provides imprisonment and fine for a manufacturer or service provider who causes a false or misleading advertisement to be published.",
  },
  cpaEcommerceRules: {
    key: "cpaEcommerceRules",
    act: ECOM_RULES,
    section: "Rules 4–6",
    title: "Duties of e-commerce entities, marketplaces and sellers",
    relevance:
      "Disclosure of seller details, grievance officer, complaint timelines, refund and return obligations for online sales.",
  },
  itIdentityTheft: {
    key: "itIdentityTheft",
    act: IT_ACT,
    section: "s. 66C",
    title: "Punishment for identity theft",
    relevance:
      "Fraudulent or dishonest use of another person’s electronic signature, password or other unique identification feature.",
  },
  itCheatingPersonation: {
    key: "itCheatingPersonation",
    act: IT_ACT,
    section: "s. 66D",
    title: "Punishment for cheating by personation using a computer resource",
    relevance:
      "Cheating by personation through any communication device or computer resource; punishable with imprisonment up to three years and/or fine up to one lakh rupees.",
  },
  bnsCheating: {
    key: "bnsCheating",
    act: BNS,
    section: "s. 318",
    title: "Cheating",
    relevance:
      "Deceiving a person to dishonestly induce delivery of property or consent, the general cheating offence in force since 1 July 2024.",
  },
  bnsPersonation: {
    key: "bnsPersonation",
    act: BNS,
    section: "s. 319",
    title: "Cheating by personation",
    relevance:
      "Pretending to be another person, or knowingly substituting one person for another, in order to cheat.",
  },
  dpdpConsent: {
    key: "dpdpConsent",
    act: DPDP,
    section: "s. 6",
    title: "Consent",
    relevance:
      "Consent must be free, specific, informed, unconditional and unambiguous, with a clear affirmative action, limited to the stated purpose.",
  },
  dpdpErasure: {
    key: "dpdpErasure",
    act: DPDP,
    section: "s. 12",
    title: "Right to correction and erasure",
    relevance:
      "A Data Principal may seek erasure of personal data given on consent, unless retention is necessary for the purpose or by law.",
  },
  dpdpGrievance: {
    key: "dpdpGrievance",
    act: DPDP,
    section: "s. 13",
    title: "Right of grievance redressal",
    relevance:
      "A Data Principal may complain to the Data Fiduciary, and escalate to the Data Protection Board of India.",
  },
  advocatesActPractice: {
    key: "advocatesActPractice",
    act: "Advocates Act, 1961",
    section: "s. 33",
    title: "Advocates alone entitled to practise",
    relevance:
      "Only enrolled advocates may practise law. NyayaMitra does not appear, advise or represent any user.",
  },
} satisfies Record<string, StatuteRef>;

export type StatuteKey = keyof typeof STATUTE_REGISTRY;

export function refs(...keys: StatuteKey[]): StatuteRef[] {
  return keys.map((key) => STATUTE_REGISTRY[key]);
}

/** Administrative redress channels. These are not statutory sections. */
export const REDRESS_CHANNELS = {
  nch: {
    label: "National Consumer Helpline (NCH)",
    detail:
      "Department of Consumer Affairs convergence helpline. Call 1915 or file on consumerhelpline.gov.in before litigating.",
    url: "https://consumerhelpline.gov.in",
    phone: "1915",
  },
  edaakhil: {
    label: "e-Jagriti (formerly e-Daakhil)",
    detail:
      "Official portal for filing consumer complaints before the District, State and National Commissions. It replaced e-Daakhil on 1 January 2025.",
    url: "https://e-jagriti.gov.in",
  },
  cyberCrime: {
    label: "National Cyber Crime Reporting Portal",
    detail:
      "Report online financial fraud within the “golden hour”. Call 1930 or file at cybercrime.gov.in and inform your bank immediately.",
    url: "https://cybercrime.gov.in",
    phone: "1930",
  },
  ccpa: {
    label: "Central Consumer Protection Authority (CCPA)",
    detail:
      "Regulator for misleading advertisements, unfair trade practices and recall of unsafe goods. Complaints can be routed through the NCH.",
    url: "https://consumerhelpline.gov.in",
  },
} as const;

interface RuleSet {
  category: GrievanceCategory;
  label: string;
  plainSummary: string;
  triggers: string[];
  statuteKeys: StatuteKey[];
  reliefs: string[];
  channels: Array<keyof typeof REDRESS_CHANNELS>;
  nextSteps: string[];
}

/**
 * Keyword triggers include English plus the four supported Indian languages so
 * classification behaves the same whichever way the grievance was spoken.
 */
const RULES: RuleSet[] = [
  {
    category: "ecommerce_non_delivery",
    label: "Non-delivery, refund or marketplace failure",
    plainSummary:
      "You paid an e-commerce seller or marketplace and the goods were not delivered, arrived wrong, or a promised refund was withheld.",
    triggers: [
      "not delivered",
      "not received",
      "no delivery",
      "refund",
      "return",
      "order",
      "courier",
      "seller",
      "amazon",
      "flipkart",
      "meesho",
      "myntra",
      "swiggy",
      "zomato",
      "डिलीवरी",
      "रिफंड",
      "ऑर्डर",
      "वापसी",
      "பொருள் வரவில்லை",
      "பணம் திரும்ப",
      "ஆர்டர்",
      "டெலிவரி",
      "డెలివరీ",
      "రిఫండ్",
      "ఆర్డర్",
      "ഡെലിവറി",
      "റീഫണ്ട്",
      "ഓർഡർ",
      "തിരികെ",
    ],
    statuteKeys: [
      "cpaConsumer",
      "cpaComplaint",
      "cpaDeficiency",
      "cpaEcommerceRules",
      "cpaFiling",
      "cpaReliefs",
      "cpaDistrictJurisdiction",
      "cpaLimitation",
    ],
    reliefs: [
      "Refund of the amount paid, with interest as the Commission considers fit under s. 39(1)(c).",
      "Compensation for loss, mental agony and litigation costs under s. 39(1)(d) and (e).",
      "A direction to the marketplace to disclose seller details and honour the published return policy.",
    ],
    channels: ["nch", "edaakhil"],
    nextSteps: [
      "Download the order confirmation, payment proof and every chat or email with the seller.",
      "Send this notice to the seller and, separately, to the marketplace grievance officer.",
      "If unresolved after 15 days, file on e-Jagriti or the NCH.",
    ],
  },
  {
    category: "fraud_personation",
    label: "Online fraud, impersonation or payment cheating",
    plainSummary:
      "Someone used a computer resource or phone call to impersonate a person or institution and induced a payment or credential disclosure.",
    triggers: [
      "otp",
      "upi",
      "fraud",
      "cheated",
      "scam",
      "phishing",
      "fake",
      "impersonat",
      "whatsapp",
      "telegram",
      "कपट",
      "ठगी",
      "धोखा",
      "ओटीपी",
      "மோசடி",
      "ஏமாற்ற",
      "ஒடிபி",
      "మోసం",
      "మోసగాడు",
      "ఒటిపి",
      "തട്ടിപ്പ്",
      "വഞ്ചന",
      "ഒടിപി",
    ],
    statuteKeys: [
      "itIdentityTheft",
      "itCheatingPersonation",
      "bnsCheating",
      "bnsPersonation",
      "cpaUtp",
      "cpaComplaint",
      "cpaFiling",
      "cpaReliefs",
      "cpaLimitation",
      "dpdpGrievance",
    ],
    reliefs: [
      "Compensation for the amount lost and for consequential loss under s. 39(1)(d).",
      "A direction to the platform or payment intermediary to freeze the beneficiary account and preserve transaction logs.",
      "Reference of the impersonation to the cyber crime cell for investigation under the IT Act and BNS provisions cited.",
    ],
    channels: ["cyberCrime", "nch", "edaakhil"],
    nextSteps: [
      "Report to 1930 / cybercrime.gov.in immediately; the first 24–72 hours matter most for freezing funds.",
      "Write to your bank or payment app to dispute the transaction and preserve logs.",
      "Do not share OTPs, screen-share or install remote-access apps at anyone’s request.",
    ],
  },
  {
    category: "misleading_advertisement",
    label: "False or misleading advertisement",
    plainSummary:
      "A seller or service provider made a false or exaggerated claim that induced you to buy, for example a miracle cure, guaranteed returns, or fake “lab certified” results.",
    triggers: [
      "advertisement",
      "advertised",
      "miracle",
      "guaranteed",
      "false claim",
      "misleading",
      "influencer",
      "विज्ञापन",
      "झूठा दावा",
      "वிளம்பரம்",
      "தவறான விளம்பரம்",
      "ప్రకటన",
      "తప్పుడు ప్రచారం",
      "പരസ്യം",
      "തെറ്റായ പരസ്യം",
    ],
    statuteKeys: [
      "cpaMisleadingAd",
      "cpaUtp",
      "cpaComplaint",
      "cpaMisleadingAdPenalty",
      "cpaFiling",
      "cpaReliefs",
      "cpaLimitation",
    ],
    reliefs: [
      "Withdrawal or correction of the misleading claim and publication of a corrective advertisement.",
      "Refund and compensation for loss caused by the induced purchase under s. 39(1)(c) and (d).",
      "Reference to the CCPA for action under s. 89 where the advertisement is false or misleading.",
    ],
    channels: ["ccpa", "nch", "edaakhil"],
    nextSteps: [
      "Preserve the advertisement itself: screenshot, recording, invoice and the date you saw it.",
      "File the advertisement copy with the NCH so the CCPA can examine it.",
      "Keep the product packaging and any “certification” claims for comparison.",
    ],
  },
  {
    category: "deficient_service",
    label: "Deficient service (banking, telecom, insurance, utilities, health)",
    plainSummary:
      "A service you paid for was performed badly, late, or not at all — for example a denied insurance claim, a dead broadband line, or an unauthorised bank charge.",
    triggers: [
      "insurance",
      "claim rejected",
      "bank",
      "telecom",
      "broadband",
      "network",
      "electricity",
      "hospital",
      "airline",
      "flight",
      "delay",
      "service charge",
      "बीमा",
      "बैंक",
      "सेवा",
      "देरी",
      "காப்பீடு",
      "வங்கி",
      "சேவை",
      "బీమా",
      "బ్యాంకు",
      "సేవ",
      "ഇൻഷുറൻസ്",
      "ബാങ്ക്",
      "സേവനം",
    ],
    statuteKeys: [
      "cpaConsumer",
      "cpaDeficiency",
      "cpaComplaint",
      "cpaFiling",
      "cpaProcedure",
      "cpaReliefs",
      "cpaDistrictJurisdiction",
      "cpaLimitation",
    ],
    reliefs: [
      "A direction to remedy the deficiency or restore the service under s. 39(1)(a).",
      "Refund of charges with interest under s. 39(1)(c).",
      "Compensation for loss, harassment and costs under s. 39(1)(d) and (e).",
    ],
    channels: ["nch", "edaakhil"],
    nextSteps: [
      "Use the provider’s internal grievance process first and keep the complaint reference number.",
      "For insurance, attach the policy, claim form, rejection letter and medical or survey records.",
      "Escalate to the sector regulator only after the provider’s stated resolution timeline lapses.",
    ],
  },
  {
    category: "unfair_contract",
    label: "Unfair contract terms",
    plainSummary:
      "A contract imposes one-sided terms: no refund under any circumstance, unilateral price changes, or waiver of your right to complain.",
    triggers: [
      "terms and conditions",
      "clause",
      "no refund",
      "cancellation charges",
      "waiver",
      "arbitration clause",
      "शर्तें",
      "अनुबंध",
      "நிபந்தனை",
      "ஒப்பந்தம்",
      "నిబంధన",
      "ఒప్పందం",
      "വ്യവസ്ഥ",
      "കരാർ",
    ],
    statuteKeys: [
      "cpaUnfairContract",
      "cpaComplaint",
      "cpaFiling",
      "cpaReliefs",
      "cpaLimitation",
      "advocatesActPractice",
    ],
    reliefs: [
      "A declaration that the impugned term is an unfair contract under s. 2(46).",
      "Refund of amounts collected under the unfair term with interest under s. 39(1)(c).",
      "Compensation and costs under s. 39(1)(d) and (e).",
    ],
    channels: ["nch", "edaakhil"],
    nextSteps: [
      "Save the full contract, the click-wrap screen and the version in force on your purchase date.",
      "Identify the exact clause you say is unfair and quote it in the notice.",
      "Keep evidence of any demand made under that clause.",
    ],
  },
  {
    category: "product_liability",
    label: "Defective or unsafe product",
    plainSummary:
      "A product was defective, unsafe, expired or failed its express warranty and caused harm, loss or injury.",
    triggers: [
      "defective",
      "damaged",
      "broken",
      "expired",
      "injury",
      "burn",
      "unsafe",
      "warranty",
      "खराब",
      "क्षतिग्रस्त",
      "चोट",
      "சேதம்",
      "பாதிப்பு",
      "పాడైన",
      "గాయం",
      "കേടായ",
      "പരിക്ക്",
    ],
    statuteKeys: [
      "cpaDefect",
      "cpaProductLiability",
      "cpaProductLiabilityApplication",
      "cpaProductLiabilityAction",
      "cpaManufacturerLiability",
      "cpaServiceProviderLiability",
      "cpaSellerLiability",
      "cpaProductLiabilityExceptions",
      "cpaFiling",
      "cpaReliefs",
      "cpaLimitation",
    ],
    reliefs: [
      "Replacement of the goods or removal of the defect under s. 39(1)(a) and (b).",
      "Refund with interest under s. 39(1)(c).",
      "Compensation for harm, including punitive damages where the Commission considers it fit, under s. 39(1)(d).",
    ],
    channels: ["nch", "edaakhil"],
    nextSteps: [
      "Photograph the product, batch number, expiry and the injury or damage before repair or disposal.",
      "Keep the invoice, warranty card and any medical records.",
      "Do not send the only sample back to the seller; keep it for inspection.",
    ],
  },
  {
    category: "general_deficiency",
    label: "General consumer grievance",
    plainSummary:
      "A paid-for good or service did not meet what was promised. The general consumer remedies apply.",
    triggers: [],
    statuteKeys: [
      "cpaConsumer",
      "cpaComplaint",
      "cpaDeficiency",
      "cpaFiling",
      "cpaProcedure",
      "cpaReliefs",
      "cpaDistrictJurisdiction",
      "cpaLimitation",
    ],
    reliefs: [
      "Refund or replacement as applicable under s. 39(1)(b) and (c).",
      "Compensation for loss or injury under s. 39(1)(d).",
      "Costs of the proceedings under s. 39(1)(e).",
    ],
    channels: ["nch", "edaakhil"],
    nextSteps: [
      "Write down what was promised, what was delivered, and the date of each event.",
      "Attach the invoice, payment proof and all correspondence.",
      "Send the notice and wait the stated period before filing.",
    ],
  },
];

export const CATEGORY_LABELS: Record<GrievanceCategory, string> = RULES.reduce(
  (acc, rule) => {
    acc[rule.category] = rule.label;
    return acc;
  },
  {} as Record<GrievanceCategory, string>,
);

function normalise(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

export interface ClassificationResult {
  category: GrievanceCategory;
  mapping: RuleMapping;
  confidence: number;
  matchedTerms: string[];
}

function mappingFor(rule: RuleSet): RuleMapping {
  return {
    category: rule.category,
    label: rule.label,
    plainSummary: rule.plainSummary,
    statutes: refs(...rule.statuteKeys),
    reliefs: rule.reliefs,
    forums: rule.channels.map((channel) => REDRESS_CHANNELS[channel]),
    nextSteps: rule.nextSteps,
  };
}

/**
 * Scores every rule against the transcript. Deterministic and side-effect free
 * so the same input always produces the same statutory mapping.
 */
export function classifyGrievance(
  text: string,
  hint?: GrievanceCategory,
): ClassificationResult {
  const haystack = normalise(text);
  let best: { rule: RuleSet; score: number; matched: string[] } | null = null;

  for (const rule of RULES) {
    const matched = rule.triggers.filter((trigger) =>
      haystack.includes(normalise(trigger)),
    );
    // Multi-word matches are stronger evidence than a single common noun.
    const score = matched.reduce(
      (sum, term) => sum + (term.includes(" ") ? 2 : 1),
      0,
    );
    if (!best || score > best.score) best = { rule, score, matched };
  }

  const generalRule = RULES[RULES.length - 1]!;
  const hinted = hint ? RULES.find((rule) => rule.category === hint) : undefined;
  // A zero-score match means nothing in the text is diagnostic: fall back to the
  // general consumer rule rather than whichever rule happens to be listed first.
  const chosenRule =
    hinted ?? (best && best.score > 0 ? best.rule : generalRule);
  const chosenMatched = hinted
    ? best?.rule.category === hinted.category
      ? best.matched
      : []
    : best?.rule.category === chosenRule.category
      ? best.matched
      : [];
  const chosenScore = hinted ? Math.max(best?.score ?? 0, 1) : (best?.score ?? 0);
  const maxTriggers = Math.max(1, chosenRule.triggers.length);

  return {
    category: chosenRule.category,
    mapping: mappingFor(chosenRule),
    confidence: Math.min(1, 0.35 + chosenScore / Math.min(6, maxTriggers)),
    matchedTerms: chosenMatched.slice(0, 6),
  };
}

export function mappingForCategory(category: GrievanceCategory): RuleMapping {
  const rule = RULES.find((r) => r.category === category) ?? RULES[RULES.length - 1]!;
  return mappingFor(rule);
}

export interface ForaDecision {
  commission: "District Commission" | "State Commission" | "National Commission";
  section: string;
  note: string;
}

/**
 * Pecuniary jurisdiction as revised by the Consumer Protection (Jurisdiction of
 * the District Commission, the State Commission and the National Commission)
 * Rules, 2021: District up to Rs 50 lakh, State above that up to Rs 2 crore,
 * National above Rs 2 crore. Limits are notified and can change.
 */
export function forumForAmount(amountInRupees: number | null): ForaDecision {
  if (amountInRupees === null || Number.isNaN(amountInRupees)) {
    return {
      commission: "District Commission",
      section: "s. 34",
      note: "File where you live or work, or where the opposite party has a branch office. Confirm the current pecuniary limit before filing.",
    };
  }
  if (amountInRupees <= 5_000_000) {
    return {
      commission: "District Commission",
      section: "s. 34",
      note: "Claims up to Rs 50,00,000 fall before the District Commission under the 2021 pecuniary rules.",
    };
  }
  if (amountInRupees <= 20_000_000) {
    return {
      commission: "State Commission",
      section: "s. 47",
      note: "Claims above Rs 50,00,000 and up to Rs 2,00,00,000 fall before the State Commission under the 2021 pecuniary rules.",
    };
  }
  return {
    commission: "National Commission",
    section: "s. 58",
    note: "Claims above Rs 2,00,00,000 fall before the National Commission under the 2021 pecuniary rules.",
  };
}

/** Two-year limitation under s. 69, computed from the cause of action. */
export function limitationDeadline(causeOfActionISO: string): Date | null {
  if (!causeOfActionISO) return null;
  const start = new Date(causeOfActionISO);
  if (Number.isNaN(start.getTime())) return null;
  const deadline = new Date(start.getTime());
  deadline.setFullYear(deadline.getFullYear() + 2);
  return deadline;
}

export const NON_ADVOCATE_DISCLAIMER =
  "NyayaMitra AI is a self-help legal information tool. It is not a law firm, does not give legal advice, and does not create an advocate–client relationship. It does not appear before any Commission or authority on your behalf. Only an advocate enrolled under the Advocates Act, 1961 may practise law. You are responsible for the accuracy of every fact you enter and for verifying the current text of every provision before you rely on it.";

export const LANGUAGE_SUPPORT_NOTE =
  "Interface and voice intake support English, Hindi, Malayalam, Tamil and Telugu. Court-facing notices and filings are generated in English, the working language of consumer commissions; you may translate them and file a vernacular version.";
