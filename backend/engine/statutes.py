"""
Deterministic statutory rule engine for the Consumer Protection Act, 2019.

Every citation comes from STATUTE_REGISTRY. The frontend keeps the same closed
registry (src/lib/statutes.ts) and scripts/check-statute-parity.mjs fails the
build if the two drift apart.

Nothing here is legal advice. See legal/LEGAL_DISCLAIMER.md.
"""

from __future__ import annotations

import re
from dataclasses import asdict, dataclass

SNAPSHOT = "2026-11-29"

CPA = "Consumer Protection Act, 2019"
IT_ACT = "Information Technology Act, 2000"
BNS = "Bharatiya Nyaya Sanhita, 2023"
DPDP = "Digital Personal Data Protection Act, 2023"
ECOM_RULES = "Consumer Protection (E-Commerce) Rules, 2020"


@dataclass(frozen=True)
class Statute:
    act: str
    section: str
    title: str
    relevance: str

    def as_dict(self, key: str) -> dict[str, str]:
        return {"key": key, **asdict(self)}


STATUTE_REGISTRY: dict[str, Statute] = {
    "cpaComplaint": Statute(
        CPA,
        "s. 2(6)",
        "Definition of “complaint”",
        "A written allegation of an unfair contract, unfair or restrictive trade practice, defective goods, deficient service, overcharging or hazardous goods.",
    ),
    "cpaConsumer": Statute(
        CPA,
        "s. 2(7)",
        "Definition of “consumer”",
        "Defines who may complain, including a person who buys goods or hires services for consideration.",
    ),
    "cpaDefect": Statute(
        CPA,
        "s. 2(10)",
        "Definition of “defect”",
        "Any fault, imperfection or shortcoming in quality, quantity, potency, purity or standard of goods.",
    ),
    "cpaDeficiency": Statute(
        CPA,
        "s. 2(11)",
        "Definition of “deficiency”",
        "Any fault, imperfection, shortcoming or inadequacy in the quality, nature or manner of performance of a service.",
    ),
    "cpaMisleadingAd": Statute(
        CPA,
        "s. 2(28)",
        "Definition of “misleading advertisement”",
        "An advertisement that falsely describes a product or service, or is likely to mislead consumers about its nature, substance or quality.",
    ),
    "cpaProductLiability": Statute(
        CPA,
        "s. 2(34)",
        "Definition of “product liability”",
        "Responsibility of a product manufacturer, seller or service provider to compensate harm caused by a defective product or deficient service.",
    ),
    "cpaUnfairContract": Statute(
        CPA,
        "s. 2(46)",
        "Definition of “unfair contract”",
        "A contract that causes a significant change in consumer rights, for example one-sided no-refund or unilateral variation clauses.",
    ),
    "cpaUtp": Statute(
        CPA,
        "s. 2(47)",
        "Definition of “unfair trade practice”",
        "Unfair or deceptive methods used to promote goods or services, including false representations and misleading claims.",
    ),
    "cpaDistrictJurisdiction": Statute(
        CPA,
        "s. 34",
        "Jurisdiction of the District Commission",
        "A District Commission may entertain complaints where the value of the goods or services paid does not exceed the notified limit.",
    ),
    "cpaFiling": Statute(
        CPA,
        "s. 35",
        "Manner in which complaint shall be made",
        "A complaint may be filed with a District Commission by the consumer, a registered consumer association, governments, or consumers with a common interest.",
    ),
    "cpaProcedure": Statute(
        CPA,
        "s. 38",
        "Procedure on admission of complaint",
        "Sets out how a District Commission admits, refers and decides a complaint, including evidence and laboratory reports.",
    ),
    "cpaReliefs": Statute(
        CPA,
        "s. 39",
        "Findings of the District Commission",
        "The Commission may order removal of the defect, replacement, refund with interest, compensation for loss or injury, and costs.",
    ),
    "cpaStateJurisdiction": Statute(
        CPA,
        "s. 47",
        "Jurisdiction of the State Commission",
        "Appeals and complaints above the District Commission’s notified pecuniary limit and up to the State limit.",
    ),
    "cpaNationalJurisdiction": Statute(
        CPA,
        "s. 58",
        "Jurisdiction of the National Commission",
        "Complaints above the State Commission’s notified pecuniary limit.",
    ),
    "cpaLimitation": Statute(
        CPA,
        "s. 69",
        "Limitation period",
        "A complaint must be filed within two years of the cause of action, unless sufficient cause for delay is shown.",
    ),
    "cpaProductLiabilityApplication": Statute(
        CPA,
        "s. 82",
        "Application of the product liability chapter",
        "Applies to every claim for compensation for harm caused by a defective product or deficient product service.",
    ),
    "cpaProductLiabilityAction": Statute(
        CPA,
        "s. 83",
        "Product liability action",
        "A product liability action may be brought against a manufacturer, service provider or seller for harm caused by a defective product.",
    ),
    "cpaManufacturerLiability": Statute(
        CPA,
        "s. 84",
        "Liability of product manufacturer",
        "Liability where the product has a manufacturing or design defect, deviates from specifications, breaches an express warranty, or lacks adequate instructions or warnings.",
    ),
    "cpaServiceProviderLiability": Statute(
        CPA,
        "s. 85",
        "Liability of product service provider",
        "Liability where a service was faulty, deficient or inadequate, or where negligence or withholding of information caused harm.",
    ),
    "cpaSellerLiability": Statute(
        CPA,
        "s. 86",
        "Liability of product sellers",
        "Liability of a seller who alters or fails to exercise reasonable care, or fails to warn of a known defect.",
    ),
    "cpaProductLiabilityExceptions": Statute(
        CPA,
        "s. 87",
        "Exceptions to product liability action",
        "Lists the limited defences available in a product liability action.",
    ),
    "cpaMisleadingAdPenalty": Statute(
        CPA,
        "s. 89",
        "Punishment for false or misleading advertisement",
        "Provides imprisonment and fine for a manufacturer or service provider who causes a false or misleading advertisement to be published.",
    ),
    "cpaEcommerceRules": Statute(
        ECOM_RULES,
        "Rules 4–6",
        "Duties of e-commerce entities, marketplaces and sellers",
        "Disclosure of seller details, grievance officer, complaint timelines, refund and return obligations for online sales.",
    ),
    "itIdentityTheft": Statute(
        IT_ACT,
        "s. 66C",
        "Punishment for identity theft",
        "Fraudulent or dishonest use of another person’s electronic signature, password or other unique identification feature.",
    ),
    "itCheatingPersonation": Statute(
        IT_ACT,
        "s. 66D",
        "Punishment for cheating by personation using a computer resource",
        "Cheating by personation through any communication device or computer resource; punishable with imprisonment up to three years and/or fine up to one lakh rupees.",
    ),
    "bnsCheating": Statute(
        BNS,
        "s. 318",
        "Cheating",
        "Deceiving a person to dishonestly induce delivery of property or consent, the general cheating offence in force since 1 July 2024.",
    ),
    "bnsPersonation": Statute(
        BNS,
        "s. 319",
        "Cheating by personation",
        "Pretending to be another person, or knowingly substituting one person for another, in order to cheat.",
    ),
    "dpdpConsent": Statute(
        DPDP,
        "s. 6",
        "Consent",
        "Consent must be free, specific, informed, unconditional and unambiguous, with a clear affirmative action, limited to the stated purpose.",
    ),
    "dpdpErasure": Statute(
        DPDP,
        "s. 12",
        "Right to correction and erasure",
        "A Data Principal may seek erasure of personal data given on consent, unless retention is necessary for the purpose or by law.",
    ),
    "dpdpGrievance": Statute(
        DPDP,
        "s. 13",
        "Right of grievance redressal",
        "A Data Principal may complain to the Data Fiduciary, and escalate to the Data Protection Board of India.",
    ),
    "advocatesActPractice": Statute(
        "Advocates Act, 1961",
        "s. 33",
        "Advocates alone entitled to practise",
        "Only enrolled advocates may practise law. NyayaMitra does not appear, advise or represent any user.",
    ),
}

REDRESS_CHANNELS: dict[str, dict[str, str]] = {
    "nch": {
        "label": "National Consumer Helpline (NCH)",
        "detail": "Department of Consumer Affairs convergence helpline. Call 1915 or file on consumerhelpline.gov.in before litigating.",
        "url": "https://consumerhelpline.gov.in",
        "phone": "1915",
    },
    "edaakhil": {
        "label": "e-Daakhil",
        "detail": "Official portal for filing consumer complaints before the District, State and National Commissions.",
        "url": "https://edaakhil.nic.in",
    },
    "cyberCrime": {
        "label": "National Cyber Crime Reporting Portal",
        "detail": "Report online financial fraud within the “golden hour”. Call 1930 or file at cybercrime.gov.in and inform your bank immediately.",
        "url": "https://cybercrime.gov.in",
        "phone": "1930",
    },
    "ccpa": {
        "label": "Central Consumer Protection Authority (CCPA)",
        "detail": "Regulator for misleading advertisements, unfair trade practices and recall of unsafe goods. Complaints can be routed through the NCH.",
        "url": "https://consumerhelpline.gov.in",
    },
}


@dataclass(frozen=True)
class Rule:
    category: str
    label: str
    plain_summary: str
    triggers: tuple[str, ...]
    statute_keys: tuple[str, ...]
    reliefs: tuple[str, ...]
    channels: tuple[str, ...]
    next_steps: tuple[str, ...]


RULES: tuple[Rule, ...] = (
    Rule(
        "ecommerce_non_delivery",
        "Non-delivery, refund or marketplace failure",
        "You paid an e-commerce seller or marketplace and the goods were not delivered, arrived wrong, or a promised refund was withheld.",
        (
            "not delivered", "not received", "no delivery", "refund", "return", "order",
            "courier", "seller", "amazon", "flipkart", "meesho", "myntra", "swiggy",
            "zomato", "डिलीवरी", "रिफंड", "ऑर्डर", "वापसी", "பொருள் வரவில்லை",
            "பணம் திரும்ப", "ஆர்டர்", "டெலிவரி", "డెలివరీ", "రిఫండ్", "ఆర్డర్",
            "ഡെലിവറി", "റീഫണ്ട്", "ഓർഡർ", "തിരികെ",
        ),
        (
            "cpaConsumer", "cpaComplaint", "cpaDeficiency", "cpaEcommerceRules",
            "cpaFiling", "cpaReliefs", "cpaDistrictJurisdiction", "cpaLimitation",
        ),
        (
            "Refund of the amount paid, with interest as the Commission considers fit under s. 39(1)(c).",
            "Compensation for loss, mental agony and litigation costs under s. 39(1)(d) and (e).",
            "A direction to the marketplace to disclose seller details and honour the published return policy.",
        ),
        ("nch", "edaakhil"),
        (
            "Download the order confirmation, payment proof and every chat or email with the seller.",
            "Send this notice to the seller and, separately, to the marketplace grievance officer.",
            "If unresolved after 15 days, file on e-Daakhil or the NCH.",
        ),
    ),
    Rule(
        "fraud_personation",
        "Online fraud, impersonation or payment cheating",
        "Someone used a computer resource or phone call to impersonate a person or institution and induced a payment or credential disclosure.",
        (
            "otp", "upi", "fraud", "cheated", "scam", "phishing", "fake", "impersonat",
            "whatsapp", "telegram", "कपट", "ठगी", "धोखा", "ओटीपी", "மோசடி", "ஏமாற்ற",
            "ஒடிபி", "మోసం", "మోసగాడు", "ఒటిపి", "തട്ടിപ്പ്", "വഞ്ചന", "ഒടിപി",
        ),
        (
            "itIdentityTheft", "itCheatingPersonation", "bnsCheating", "bnsPersonation",
            "cpaUtp", "cpaComplaint", "cpaFiling", "cpaReliefs", "cpaLimitation",
            "dpdpGrievance",
        ),
        (
            "Compensation for the amount lost and for consequential loss under s. 39(1)(d).",
            "A direction to the platform or payment intermediary to freeze the beneficiary account and preserve transaction logs.",
            "Reference of the impersonation to the cyber crime cell for investigation under the IT Act and BNS provisions cited.",
        ),
        ("cyberCrime", "nch", "edaakhil"),
        (
            "Report to 1930 / cybercrime.gov.in immediately; the first 24–72 hours matter most for freezing funds.",
            "Write to your bank or payment app to dispute the transaction and preserve logs.",
            "Do not share OTPs, screen-share or install remote-access apps at anyone’s request.",
        ),
    ),
    Rule(
        "misleading_advertisement",
        "False or misleading advertisement",
        "A seller or service provider made a false or exaggerated claim that induced you to buy, for example a miracle cure, guaranteed returns, or fake “lab certified” results.",
        (
            "advertisement", "advertised", "miracle", "guaranteed", "false claim",
            "misleading", "influencer", "विज्ञापन", "झूठा दावा", "விளம்பரம்",
            "தவறான விளம்பரம்", "ప్రకటన", "తప్పుడు ప్రచారం", "പരസ്യം", "തെറ്റായ പരസ്യം",
        ),
        (
            "cpaMisleadingAd", "cpaUtp", "cpaComplaint", "cpaMisleadingAdPenalty",
            "cpaFiling", "cpaReliefs", "cpaLimitation",
        ),
        (
            "Withdrawal or correction of the misleading claim and publication of a corrective advertisement.",
            "Refund and compensation for loss caused by the induced purchase under s. 39(1)(c) and (d).",
            "Reference to the CCPA for action under s. 89 where the advertisement is false or misleading.",
        ),
        ("ccpa", "nch", "edaakhil"),
        (
            "Preserve the advertisement itself: screenshot, recording, invoice and the date you saw it.",
            "File the advertisement copy with the NCH so the CCPA can examine it.",
            "Keep the product packaging and any “certification” claims for comparison.",
        ),
    ),
    Rule(
        "deficient_service",
        "Deficient service (banking, telecom, insurance, utilities, health)",
        "A service you paid for was performed badly, late, or not at all — for example a denied insurance claim, a dead broadband line, or an unauthorised bank charge.",
        (
            "insurance", "claim rejected", "bank", "telecom", "broadband", "network",
            "electricity", "hospital", "airline", "flight", "delay", "service charge",
            "बीमा", "बैंक", "सेवा", "देरी", "காப்பீடு", "வங்கி", "சேவை", "బీమా",
            "బ్యాంకు", "సేవ", "ഇൻഷുറൻസ്", "ബാങ്ക്", "സേവനം",
        ),
        (
            "cpaConsumer", "cpaDeficiency", "cpaComplaint", "cpaFiling", "cpaProcedure",
            "cpaReliefs", "cpaDistrictJurisdiction", "cpaLimitation",
        ),
        (
            "A direction to remedy the deficiency or restore the service under s. 39(1)(a).",
            "Refund of charges with interest under s. 39(1)(c).",
            "Compensation for loss, harassment and costs under s. 39(1)(d) and (e).",
        ),
        ("nch", "edaakhil"),
        (
            "Use the provider’s internal grievance process first and keep the complaint reference number.",
            "For insurance, attach the policy, claim form, rejection letter and medical or survey records.",
            "Escalate to the sector regulator only after the provider’s stated resolution timeline lapses.",
        ),
    ),
    Rule(
        "unfair_contract",
        "Unfair contract terms",
        "A contract imposes one-sided terms: no refund under any circumstance, unilateral price changes, or waiver of your right to complain.",
        (
            "terms and conditions", "clause", "no refund", "cancellation charges",
            "waiver", "arbitration clause", "शर्तें", "अनुबंध", "நிபந்தனை", "ஒப்பந்தம்",
            "నిబంధన", "ఒప్పందం", "വ്യവസ്ഥ", "കരാർ",
        ),
        (
            "cpaUnfairContract", "cpaComplaint", "cpaFiling", "cpaReliefs",
            "cpaLimitation", "advocatesActPractice",
        ),
        (
            "A declaration that the impugned term is an unfair contract under s. 2(46).",
            "Refund of amounts collected under the unfair term with interest under s. 39(1)(c).",
            "Compensation and costs under s. 39(1)(d) and (e).",
        ),
        ("nch", "edaakhil"),
        (
            "Save the full contract, the click-wrap screen and the version in force on your purchase date.",
            "Identify the exact clause you say is unfair and quote it in the notice.",
            "Keep evidence of any demand made under that clause.",
        ),
    ),
    Rule(
        "product_liability",
        "Defective or unsafe product",
        "A product was defective, unsafe, expired or failed its express warranty and caused harm, loss or injury.",
        (
            "defective", "damaged", "broken", "expired", "injury", "burn", "unsafe",
            "warranty", "खराब", "क्षतिग्रस्त", "चोट", "சேதம்", "பாதிப்பு", "పాడైన",
            "గాయం", "കേടായ", "പരിക്ക്",
        ),
        (
            "cpaDefect", "cpaProductLiability", "cpaProductLiabilityApplication",
            "cpaProductLiabilityAction", "cpaManufacturerLiability",
            "cpaServiceProviderLiability", "cpaSellerLiability",
            "cpaProductLiabilityExceptions", "cpaFiling", "cpaReliefs", "cpaLimitation",
        ),
        (
            "Replacement of the goods or removal of the defect under s. 39(1)(a) and (b).",
            "Refund with interest under s. 39(1)(c).",
            "Compensation for harm, including punitive damages where the Commission considers it fit, under s. 39(1)(d).",
        ),
        ("nch", "edaakhil"),
        (
            "Photograph the product, batch number, expiry and the injury or damage before repair or disposal.",
            "Keep the invoice, warranty card and any medical records.",
            "Do not send the only sample back to the seller; keep it for inspection.",
        ),
    ),
    Rule(
        "general_deficiency",
        "General consumer grievance",
        "A paid-for good or service did not meet what was promised. The general consumer remedies apply.",
        (),
        (
            "cpaConsumer", "cpaComplaint", "cpaDeficiency", "cpaFiling", "cpaProcedure",
            "cpaReliefs", "cpaDistrictJurisdiction", "cpaLimitation",
        ),
        (
            "Refund or replacement as applicable under s. 39(1)(b) and (c).",
            "Compensation for loss or injury under s. 39(1)(d).",
            "Costs of the proceedings under s. 39(1)(e).",
        ),
        ("nch", "edaakhil"),
        (
            "Write down what was promised, what was delivered, and the date of each event.",
            "Attach the invoice, payment proof and all correspondence.",
            "Send the notice and wait the stated period before filing.",
        ),
    ),
)

CATEGORY_IDS: tuple[str, ...] = tuple(rule.category for rule in RULES)
CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
MAX_TEXT_LENGTH = 8000


def sanitize_text(value: str) -> str:
    """Removes control characters and clamps length. Never strips Indic letters."""
    normalised = CONTROL_CHARS.sub(" ", value).replace("\r\n", "\n").strip()
    return normalised[:MAX_TEXT_LENGTH]


def _normalise(value: str) -> str:
    return re.sub(r"\s+", " ", value.lower()).strip()


def _mapping(rule: Rule) -> dict[str, object]:
    return {
        "category": rule.category,
        "label": rule.label,
        "plainSummary": rule.plain_summary,
        "statutes": [
            STATUTE_REGISTRY[key].as_dict(key) for key in rule.statute_keys
        ],
        "reliefs": list(rule.reliefs),
        "forums": [REDRESS_CHANNELS[channel] for channel in rule.channels],
        "nextSteps": list(rule.next_steps),
    }


def classify(text: str, hint: str | None = None) -> dict[str, object]:
    """Deterministic keyword scoring, identical to the frontend implementation."""
    haystack = _normalise(text)
    best_rule: Rule | None = None
    best_score = -1
    best_matched: list[str] = []

    for rule in RULES:
        matched = [t for t in rule.triggers if _normalise(t) in haystack]
        score = sum(2 if " " in term else 1 for term in matched)
        if score > best_score:
            best_rule, best_score, best_matched = rule, score, matched

    chosen = next((r for r in RULES if r.category == hint), None) if hint else None
    if chosen is None:
        # Zero score means nothing in the text is diagnostic; use the general rule
        # rather than whichever rule happens to be declared first.
        chosen = best_rule if (best_rule is not None and best_score > 0) else RULES[-1]
    matched_terms = best_matched if best_rule is chosen else []
    max_triggers = max(1, len(chosen.triggers))
    confidence = min(1.0, 0.35 + max(best_score, 0) / min(6, max_triggers))

    return {
        "category": chosen.category,
        "mapping": _mapping(chosen),
        "confidence": round(confidence, 3),
        "matchedTerms": matched_terms[:6],
    }


def forum_for_amount(amount: float | None) -> dict[str, str]:
    if amount is None:
        return {
            "commission": "District Commission",
            "section": "s. 34",
            "note": "File where you live or work, or where the opposite party has a branch office. Confirm the current pecuniary limit before filing.",
        }
    if amount <= 5_000_000:
        return {
            "commission": "District Commission",
            "section": "s. 34",
            "note": "Claims up to Rs 50,00,000 fall before the District Commission under the 2021 pecuniary rules.",
        }
    if amount <= 20_000_000:
        return {
            "commission": "State Commission",
            "section": "s. 47",
            "note": "Claims above Rs 50,00,000 and up to Rs 2,00,00,000 fall before the State Commission under the 2021 pecuniary rules.",
        }
    return {
        "commission": "National Commission",
        "section": "s. 58",
        "note": "Claims above Rs 2,00,00,000 fall before the National Commission under the 2021 pecuniary rules.",
    }


NON_ADVOCATE_DISCLAIMER = (
    "NyayaMitra AI is a self-help legal information tool. It is not a law firm, "
    "does not give legal advice, and does not create an advocate–client relationship. "
    "Only an advocate enrolled under the Advocates Act, 1961 may practise law."
)
