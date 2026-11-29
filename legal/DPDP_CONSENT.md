# DPDP Consent, Purpose Limitation and Erasure Notice

**Product:** NyayaMitra AI — voice-first consumer grievance and legal redressal PWA
**Instrument:** Digital Personal Data Protection Act, 2023 ("DPDP Act")
**Consent version:** `dpdp-v1.0` · **Effective:** 29 November 2026

This document is the notice required by **s. 5** of the DPDP Act and the record of the
consent design implemented in `src/components/ConsentModal.tsx`, `src/lib/privacy.ts`
and `src/lib/hash.ts`. Where this document and the running code disagree, the code
governs what actually happens; report the discrepancy to the grievance officer.

---

## 1. Roles

| Party | Role under the DPDP Act |
| --- | --- |
| The person using NyayaMitra | **Data Principal** |
| The operator of this deployment (named by `OPERATOR_LEGAL_NAME`) | **Data Fiduciary** |
| Browser speech engine (where used) | Independent controller/processor of the browser vendor — see §6 |
| Hosting provider, if self-hosted | **Data Processor**, bound by contract, no independent use |

NyayaMitra is **not** a law firm, a legal services provider, or an advocate. See
`legal/LEGAL_DISCLAIMER.md`.

---

## 2. What is processed, why, and for how long

Consent is requested **per purpose**, with no pre-ticked switches. The statutory
mapping purpose is required for the core service; the other two are genuinely optional.

| # | Purpose | Data | Lawful basis | Retention | Where it lives |
| --- | --- | --- | --- | --- | --- |
| 1 | Speech-to-text for dictation | Microphone audio, converted to text by the browser's speech engine | Consent — s. 6(1) | **0 bytes stored by NyayaMitra.** Audio is never recorded, buffered to disk, uploaded or logged | Ephemeral, in the browser's speech engine only |
| 2 | Statutory mapping and notice drafting | The text you dictate or type; the details you enter (name, address, phone, email, opposite party, amount, dates) | Consent — s. 6(1) | Held in the tab's memory and, only if purpose 3 is granted, in `localStorage` | Your device; optionally the stateless engine for a single request |
| 3 | Local draft storage | The same case details plus evidence **metadata** (file name, size, type, SHA-256 digest) | Consent — s. 6(1) | Until you press **Erase my data**, clear site data, or the browser evicts it | `localStorage` keys prefixed `nyayamitra.` |
| 4 | Evidence integrity | File bytes read locally to compute a SHA-256 digest | Consent — s. 6(1) | The digest and file metadata are kept with the draft; **the file itself is never retained by the app** | Your device |
| 5 | Service security | IP address, held for rate limiting | Legitimate use — s. 7 (security) | At most 60 seconds, in process memory of the engine; never written to a log | Engine memory |

### What is never collected

- No audio recordings, no waveform data, no voiceprints.
- No advertising identifiers, analytics events, session replay, heatmaps or A/B cookies.
- No contact list, location, camera, clipboard or device-file access beyond files you pick.
- No account, password, Aadhaar number, PAN, card number or OTP. The product never asks
  for credentials and the interface warns users never to share an OTP.
- No server-side case database. The Django engine has `DATABASES = {}` and defines no models.

---

## 3. Consent mechanics (s. 6)

1. **Free** — the app is usable without granting purposes 1 or 3 (type instead; do not
   save the draft). No service is withheld as leverage for unrelated data.
2. **Specific** — three separate switches, each with its own plain-language explanation.
3. **Informed** — this notice, the in-app expandable note, and the statutory references.
4. **Unconditional and unambiguous** — the accept button is disabled until the user takes
   a clear affirmative action on the mapping purpose. There is no implied consent, no
   "by continuing you agree", and no pre-selected toggle.
5. **Purpose limitation** — data is used only for the selected purpose. The engine
   returns a mapping and discards the request; it does not train models, profile users
   or enrich data.
6. **Withdrawal** — as easy as giving consent: **Erase my data** in the header or footer.
   Withdrawal does not affect the lawfulness of processing already carried out.

Consent records (`version`, `grantedAt`, purpose booleans, language) are stored locally
so the user is not asked again on every visit. They contain no case content.

---

## 4. Notice in an Eighth Schedule language (s. 5(3))

The interface, the consent switches and the voice intake are available in **English,
Hindi, Malayalam, Tamil and Telugu** (`src/lib/i18n.ts`). The operative consent text in
this file and the generated court-facing notice are in English; the in-app consent
modal carries a translated summary of every purpose in the selected language.

---

## 5. Children (s. 9)

The service is intended for adults. It does not knowingly process the personal data of a
child under 18, does not track or target children, and does not process data likely to
cause a detrimental effect on a child. A parent or guardian acting for a minor consumer
must enter their own contact details as the complainant; s. 2(5)(vii) of the Consumer
Protection Act, 2019 permits a parent or legal guardian to file as complainant.

---

## 6. Third parties and the browser speech engine

NyayaMitra makes **no third-party requests** from the application shell: fonts are system
fonts, there is no CDN, analytics tag, error tracker or advertising script, and the
Content-Security-Policy blocks any origin other than the app and its own statutory
engine.

The one exception is inherent to the voice feature, and it is disclosed in the consent
modal:

> The Web Speech API is implemented by the browser. In Chromium-based browsers, speech
> recognition may send audio to the browser vendor's speech service. NyayaMitra never
> receives, records, stores or logs that audio.

A user who does not want any vendor processing can:

- type the grievance instead (fully supported, same statutory output), or
- use a browser whose speech engine runs on-device, or
- deploy a self-hosted, DPDP-compliant speech engine through the documented
  `registerVoiceEngine` extension point in `src/lib/voice.ts` (no vendor is wired in by
  default, and no vendor endpoint is assumed).

---

## 7. Storage location, cross-border transfer and erasure (s. 12)

- All case data and evidence metadata live in the **user's browser**.
- If the optional Django engine is configured, only the grievance text is sent, for the
  duration of one request, over the configured origin. That deployment should be hosted
  in India; if it is not, the operator must document the transfer under **s. 16** and any
  restriction notified by the Central Government.
- **Erasure** (`Erase my data`) removes:
  - every `localStorage` key beginning `nyayamitra.`,
  - all `sessionStorage` for the origin,
  - every Cache Storage entry created by the service worker,
  - all in-memory case state, evidence handles and generated notices.
- Evidence **files** are never copied into app storage, so there is nothing else to
  delete; originals remain wherever the user saved them.
- The engine keeps no copy, so no server-side erasure request is needed. If a deployment
  adds any persistence, this document must be updated before that feature ships.

---

## 8. Rights and grievance redressal (ss. 11–13)

| Right | How it is exercised |
| --- | --- |
| Access — s. 11 | Everything processed is visible on screen; the draft and evidence index are in local storage and can be inspected in the browser |
| Correction and completion — s. 12(2) | Edit any field; the notice regenerates from the corrected values |
| Erasure — s. 12(3) | **Erase my data** |
| Grievance redressal — s. 13 | Write to the grievance officer below; escalate to the Data Protection Board of India if unresolved |
| Nomination — s. 14 | Not applicable: no account or continuing service relationship exists |

**Grievance officer:** `GRIEVANCE_OFFICER_NAME` · `GRIEVANCE_OFFICER_EMAIL`
**Data protection contact:** `DATA_PROTECTION_CONTACT`
These placeholders are supplied by the deployment's environment (`.env.example`) and
must be replaced with a named person and a monitored mailbox before launch.

---

## 9. Security safeguards (s. 8(5))

- SHA-256 evidence hashing in the browser via Web Crypto (`src/lib/hash.ts`).
- No audio retention, no upload path for evidence, no case database.
- Strict CSP, HSTS, `frame-ancestors 'none'`, `nosniff`, restrictive
  `Permissions-Policy`, and no third-party origins (`next.config.mjs`,
  `backend/engine/middleware.py`).
- Input sanitisation and length clamps on both client and server.
- Non-root, read-only, capability-dropped containers (`Dockerfile`, `docker-compose.yml`).
- Detailed threat model and residual risks: `docs/SECURITY.md`.

A personal data breach, if it ever occurs, will be notified to the Data Protection Board
and to affected Data Principals as required by s. 8(6), without undue delay.

---

## 10. Changes

Material changes to purposes require a new consent version (`dpdp-v2.0`), a fresh
affirmative choice, and a changelog entry here. Consent is never widened by editing this
document alone.

| Version | Date | Change |
| --- | --- | --- |
| v1.0 | 2026-11-29 | Initial notice: three granular purposes, local-only storage, zero audio retention, erasure implementation |

---

## 11. Statutory references

- Digital Personal Data Protection Act, 2023 — ss. 4, 5, 6, 7, 8, 9, 11, 12, 13, 16.
- Consumer Protection Act, 2019 — ss. 2(5), 2(6), 2(7), 35, 39, 69 (for the grievance
  handling described in the product).
- Advocates Act, 1961 — s. 33 (no practice of law by this tool).

This notice is legal-information documentation for a self-help tool. It is not legal
advice to any reader.
