<div align="center">

# ⚖️ NyayaMitra AI <span lang="hi">(न्यायमित्र)</span>

### *Voice-first consumer grievance and legal-redressal infrastructure for India*

[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tests](https://img.shields.io/badge/E2E-27%2F27-10B981?style=for-the-badge)](docs/INSPECTOR_REPORT.md)
[![DPDP](https://img.shields.io/badge/Privacy-DPDP_2023-10B981?style=for-the-badge)](legal/DPDP_CONSENT.md)
[![CPA](https://img.shields.io/badge/Statute-CPA_2019-F59E0B?style=for-the-badge)](legal/LEGAL_DISCLAIMER.md)

**[Quickstart](#-run-it-in-60-seconds-no-api-keys) · [Architecture](#-system-architecture) · [Case studies](#-case-studies) · [Features](#-feature-breakdown) · [Compliance](#-legal-and-compliance-framework) · [Verification](#-verification)**

</div>

> **Not legal advice.** NyayaMitra AI is self-help drafting software. It is not a law firm, does not appear for anyone, and creates no advocate-client relationship. Only an advocate enrolled under the Advocates Act, 1961 may practise law. See [legal/LEGAL_DISCLAIMER.md](legal/LEGAL_DISCLAIMER.md).

---

## Contents

1. [What it is and why it exists](#-what-it-is-and-why-it-exists)
2. [Run it in 60 seconds (no API keys)](#-run-it-in-60-seconds-no-api-keys)
3. [System architecture](#-system-architecture)
4. [The voice-to-notice workflow](#-the-voice-to-notice-workflow)
5. [Feature breakdown](#-feature-breakdown)
6. [Case studies](#-case-studies)
7. [Interface tour](#-interface-tour)
8. [Evidence vault and Section VII](#-evidence-vault-and-section-vii)
9. [The 15-day notice window](#-the-15-day-notice-window)
10. [WhatsApp dispatch](#-whatsapp-dispatch)
11. [Legal and compliance framework](#-legal-and-compliance-framework)
12. [Security and privacy](#-security-and-privacy)
13. [Tech stack](#-tech-stack)
14. [Repository structure](#-repository-structure)
15. [Configuration](#-configuration)
16. [Verification](#-verification)
17. [Limitations](#-limitations)
18. [Submission assets](#-submission-assets)

---

## 🎯 What it is and why it exists

NyayaMitra AI turns one spoken grievance into a **Consumer Protection Act, 2019 legal notice**, a **National Consumer Helpline draft**, and a **SHA-256 sealed evidence pack** — on the device, in five languages, with **no account, no evidence upload and no API keys**.

India's cybercrime portal recorded **22,68,346 incidents in 2024**, including **19,18,835 financial-fraud complaints** and **₹22,848 crore** reported lost (Ministry of Home Affairs, Lok Sabha Q.344, 22 July 2025). NCRB counted only **1,01,928** police-registered cybercrime cases that year. Reporting and legal remedy are disconnected.

The remedy itself is real. The Consumer Protection Act, 2019 gives a right to file (s. 35), reliefs including refund with interest and compensation (s. 39), and a two-year limitation (s. 69). But the path is English-first, court-formatted and intimidating. A person who has just lost ₹12,499 to an online seller is not going to read a statute before bed.

**NyayaMitra closes the drafting gap** — not the merits gap. It helps a consumer say what happened, cite the correct provisions, preserve evidence and reach the right forum. It does not decide whether they will win.

### At a glance

| | |
|---|---|
| **Languages** | English, Hindi, Malayalam, Tamil, Telugu (voice + interface) |
| **Statutory registry** | 31 verified provisions, closed set, TS ↔ Python parity tested |
| **Evidence** | Per-file SHA-256 + a manifest digest, computed with Web Crypto |
| **Audio retained** | **0 bytes** — no recording, no blob, no upload endpoint |
| **API keys required** | **None** — deterministic drafting works offline |
| **Tests** | 9 Playwright tests × 3 viewports (27 checks) · 23 Django tests |
| **Runtime** | Next.js 15 PWA · optional stateless Django engine · Docker Compose |

---

## 🚀 Run it in 60 seconds (no API keys)

```bash
git clone https://github.com/saviochackoxavier-tech/nyayamitra-ai.git
cd nyayamitra-ai
docker compose up --build
```

Open **<http://localhost:3000>**. There is **no `.env` to create, no key to paste and no database to provision.**

You will see a gold banner:

> **API key not set — local mode.** Drafting, hashing and PDF export run on this device.

That is the expected keyless state. The optional Django engine is opt-in:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000 docker compose --profile engine up --build
```

### Without Docker

```bash
bun install
bun run dev        # http://127.0.0.1:3000
```

`next start` warns because the project uses `output: "standalone"`; the container runs `.next/standalone/server.js` directly. Full setup, ports and engine instructions: **[docs/SUBMISSION.md](docs/SUBMISSION.md)**.

---

## 🏗️ System architecture

```text
+-------------------------------------------------------------------+
| 1. INTAKE                                                         |
|    voice (Web Speech, 5 locales)  |  typing  |  3 quick chips     |
+-----------------------------------+-------------------------------+
                                    |
                                    v
+-------------------------------------------------------------------+
| 2. CLASSIFY                                                       |
|    deterministic keyword scoring over a CLOSED 31-provision table |
|    no model call, no generated section numbers                    |
+----------------+------------------+-------------------------------+
                 |                  |                  |
                 v                  v                  v
     +-------------------+ +------------------+ +---------------------+
     | 3a. DRAFT         | | 3b. SEAL         | | 3c. TRACK           |
     | notice + NCH text | | SHA-256 manifest | | 15-day notice window|
     | CPA / IT / DPDP   | | per file + index | | milestones, e-Daakhil|
     +---------+---------+ +--------+---------+ +----------+----------+
               |                    |                      |
               v                    v                      v
     +-------------------+ +------------------+ +---------------------+
     | A4 PDF            | | WhatsApp summary | | Filing checklist    |
     | Section VII cites | | phone + encoded  | | dispatch date saved |
     | the manifest      | | text, user sends | | on this device      |
     +-------------------+ +------------------+ +---------------------+
```

### Trust boundaries

```text
+----------------------------- YOUR DEVICE ------------------------------+
|                                                                        |
|  microphone --> transcript --> classifier --> notice --> PDF           |
|                       |                                                |
|                       +--> localStorage: consent, draft, evidence index|
|                                                                        |
|  evidence file --> SHA-256 --> digest only (the file itself is dropped)|
|                                                                        |
|  "Erase my data" --> removes every nyayamitra.* key and the PWA cache  |
|                                                                        |
+------------------------------------+-----------------------------------+
                                     | optional, user-initiated, text only
                                     v
                    +------------------------------------+
                    | Django engine (opt-in, stateless)  |
                    | no database / no admin / parity    |
                    +------------------------------------+
```

**The browser is the system of record.** There is no case database, no upload endpoint and no analytics. The optional engine receives text only when the user presses “Verify with engine”, and the app keeps working when it is absent.

---

## 🎙️ The voice-to-notice workflow

1. **Consent, then capture.** Three DPDP purposes, none pre-ticked. The microphone never opens without the transcription purpose.
2. **Speak or tap.** Choose a language, press the orb, or start from a quick chip. The transcript is editable text — never audio.
3. **Classify.** Deterministic scoring selects one of seven categories and its registered provisions. If nothing matches, the general consumer rule is used instead of guessing.
4. **Seal.** Each evidence file is hashed locally; a manifest digest covers the sorted set and is printed into Section VII.
5. **Draft and dispatch.** Generate the notice, NCH draft, PDF, WhatsApp summary and filing timeline. Nothing is sent until the user sends it.

---

## ✨ Feature breakdown

| Feature | What it actually does |
|---|---|
| **Voice-first intake** | Web Speech API at `en-IN`, `hi-IN`, `ml-IN`, `ta-IN`, `te-IN`, with a typed fallback and a hard stop on unmount |
| **Quick-start chips** | “Fake e-commerce delivery / Empty box”, “Unauthorized bank deduction / UPI scam”, “Defective product & refund refused” seed the transcript, date and category in one tap |
| **Deterministic statutory engine** | Scores a closed registry of 31 provisions; the notice builder cannot emit an unregistered section |
| **A4 notice + NCH draft** | Parties, facts, grounds, relief, limitation, forum, evidence index, declaration and non-advocate disclaimer |
| **SHA-256 evidence vault** | Per-file digest plus a manifest digest, computed with Web Crypto; files never leave the tab |
| **Section VII integrity block** | The digest appears in the notice preview and the PDF; the vault states when Section VII has picked it up |
| **15-day notice tracker** | Days remaining, progress bar, dispatch record, milestone checklist and e-Daakhil link |
| **WhatsApp dispatch** | Normalises the seller's number and opens WhatsApp with a URI-encoded summary; the user presses send |
| **PDF without dependencies** | A small in-house writer for Latin text; Indic text falls back to the browser's print-to-PDF so no glyph is lost |
| **Keyless operation** | No model provider, no payment provider, no database; drafting is local and deterministic |

---

## 📚 Case studies

> These are **representative composite scenarios**, built from common NCH/NCRP complaint patterns. The names are illustrative, not testimonials, and no recovery outcome is claimed. Both follow the exact flow the app implements.

### Case study 1 — The “empty box” marketplace scam (Kochi, Kerala)

**The situation.** Rajesh, 58, buys a laptop worth **₹54,999** from an online marketplace. The courier hands over a sealed carton; inside are bricks and packing foam. The seller's support page demands an unboxing video he never recorded, and the marketplace closes the ticket as “delivered”.

**Why the normal path fails.** He has a real claim under the Consumer Protection Act, 2019, but the notice has to identify the parties, the cause of action, the deficiency, the relief and the limitation date. Drafting help costs more than the fight is worth; the e-Daakhil form assumes he knows which Commission has jurisdiction.

**What NyayaMitra does.**
- He taps **“Fake e-commerce delivery / Empty box”**, then edits the sample to his own facts in Malayalam.
- The classifier selects the e-commerce non-delivery rule: **s. 2(6)** (complaint), **s. 2(11)** (deficiency), **Consumer Protection (E-Commerce) Rules, 2020, Rules 4–6**, **s. 35** (filing), **s. 39** (relief), **s. 34** (District Commission) and **s. 69** (limitation).
- He drops the invoice and the support chat into the vault. Each gets a SHA-256 digest; the manifest digest is written into **Section VII** of the notice.
- The app computes the two-year limitation date, sets the forum from the claimed amount under the 2021 pecuniary rules, and produces the PDF plus an NCH draft.

**What he has at the end.** A dated, citation-backed notice he can send, a tamper-evident evidence index, a helpline draft, and a filing route — without a drafting fee. Whether the seller pays remains a merits question for the Commission.

### Case study 2 — UPI phishing and an unauthorised debit (Ernakulam)

**The situation.** Anitha, 21, receives a “delivery fee pending” SMS with a link to a fake UPI page. She enters her UPI PIN; **₹5,499** leaves her account to a mule handle. The SMS disappears, and she does not know whether to call the bank, the cyber cell or a consumer forum.

**Why the normal path fails.** The golden hour matters for freezing funds, but the reporting routes are separate: **1930 / cybercrime.gov.in** for the fraud, the bank's nodal officer for the debit, and the consumer route for the service deficiency. Each wants a different written account.

**What NyayaMitra does.**
- She taps **“Unauthorized bank deduction / UPI scam”** and speaks the sequence in Malayalam.
- The classifier selects the impersonation rule: **IT Act ss. 66C and 66D**, **BNS ss. 318 and 319**, **CPA s. 2(47)** (unfair trade practice), **s. 35**, **s. 39**, **s. 69**, and **DPDP s. 13** for the data-grievance route.
- She hashes the SMS screenshot and the bank statement page. The manifest digest enters Section VII.
- The notice names the bank's grievance officer as the recipient, demands reversal and preservation of transaction logs, and the app surfaces the 1930 / cybercrime.gov.in channel alongside e-Daakhil.

**What she has at the end.** A written, time-stamped account with the fraud provisions cited, an evidence manifest, and a clear sequence: report to 1930, escalate to the bank, then file if the debit is not reversed. The app does not promise a chargeback.

---

## 📸 Interface tour

The UI is a single obsidian workspace (`#0F172A`) with saffron accents (`#F59E0B`), verified at **375 / 768 / 1440 px**. The three capture slots below are placeholders for the submission screenshots; the wireframes describe the exact layout until they are captured.

| # | Capture path | What the judge should see |
|---|---|---|
| 1 | `docs/screenshots/01-voice-orb.png` | Quick chips above the orb, language row, editable transcript, keyless banner |
| 2 | `docs/screenshots/02-evidence-vault.png` | A dropped invoice, its 64-hex digest, the manifest digest and “Section VII cites this digest” |
| 3 | `docs/screenshots/03-notice-timeline.png` | The notice preview with statutory grounds, Section VII, the countdown and e-Daakhil link |

<!-- Uncomment after capturing, and commit the PNGs:
![Voice orb and quick chips](docs/screenshots/01-voice-orb.png)
![Evidence vault](docs/screenshots/02-evidence-vault.png)
![Notice and countdown](docs/screenshots/03-notice-timeline.png)
-->

### 1 · Voice orb and quick chips

```text
+------------------------------------------------------------------+
|  NYAYAMITRA AI                                  Local mode  [?]  |
+------------------------------------------------------------------+
|  Quick start                                                     |
|  +---------------------+ +---------------------+ +--------------+ |
|  | Fake e-commerce     | | Unauthorized bank   | | Defective    | |
|  | delivery / Empty box| | deduction / UPI scam| | product      | |
|  +---------------------+ +---------------------+ +--------------+ |
|                                                                  |
|                          .-~~~~~-.                               |
|                       .-~   MIC   ~-.      saffron orb, 3 rings  |
|                       `-~         ~-'                            |
|                                                                  |
|  Transcript   "I paid Rs 12,499 ... "                  118/8000  |
|  [ Map my grievance  -> ]                                        |
+------------------------------------------------------------------+
```

### 2 · Evidence vault and Section VII

```text
+-------------------------------+  +-------------------------------+
|  EVIDENCE VAULT               |  |  SECTION VII · EVIDENCE       |
|  +-------------------------+  |  |  Manifest SHA-256             |
|  |  drop invoice-1187.pdf  |  |  |  9f2c41e7...c8a1              |
|  +-------------------------+  |  |  1 item · hashed on device    |
|  invoice-1187.pdf   18.4 KB   |  |  no upload endpoint           |
|  SHA-256  4b7d...e902   [copy]|  +-------------------------------+
|  [ Verify integrity ]         |
+-------------------------------+
```

### 3 · Notice and 15-day tracker

```text
+------------------------------------------------------------------+
|  STATUTORY NOTICE            NM/2026/7K2Q9     1,284 words        |
|  Consumer Protection Act, 2019 · Deficiency in service           |
|  [ Download PDF ] [ Print ] [ Copy ] [ WhatsApp ]                |
+------------------------------------------------------------------+
|  15-DAY NOTICE WINDOW                          Days remaining 15 |
|  [##########--------------------------]  closes 14 Dec 2026      |
|  (check) Notice prepared   (dot) Notice sent   ( ) File e-Daakhil |
+------------------------------------------------------------------+
```

---

## 🔐 Evidence vault and Section VII

Dropping a file triggers, in order:

1. Type and size validation (20 files, 25 MB each).
2. `crypto.subtle.digest("SHA-256", bytes)` on the raw file, in the tab.
3. A per-file digest shown immediately, with copy and integrity re-check.
4. A **manifest digest** over `name + size + sha256`, sorted, so identical sets always produce the same value.
5. The manifest flows into the notice: **Section VII** publishes it, the PDF footer repeats it, and the NCH draft carries it.

**What this proves:** the file you present later is byte-identical to the file you held today. **What it does not prove:** who held it, or when. A hash is tamper-evident, not a signature or a trusted timestamp — and the app says so. The original file is never stored, so keep it; only the digest survives.

---

## ⏳ The 15-day notice window

The tracker computes a due date from the notice issue date (or from the dispatch date once you record it), using local-midnight arithmetic to avoid timezone drift. It shows:

- days remaining and a progress bar (`aria-valuenow` exposed);
- **Notice prepared → Notice sent → Response window → File on e-Daakhil**;
- a persisted dispatch date, tied to the notice reference and removed by “Erase my data”;
- a direct link to <https://edaakhil.nic.in>.

**Legal accuracy note.** The Consumer Protection Act, 2019 does **not** prescribe a mandatory 15-day pre-litigation notice. The 15 days is the response window the notice itself sets — a sensible drafting choice, not a statutory bar. e-Daakhil filing is available at any time within the two-year limitation under s. 69. The interface states this rather than inventing a mandate.

---

## 💬 WhatsApp dispatch

The notice summary is built from the generated sections, normalised to digits, and URI-encoded:

```text
https://api.whatsapp.com/send?phone=919876543210&text=<encodeURIComponent(summary)>
```

- 10-digit Indian numbers get the `91` prefix; a leading `0` is dropped; longer numbers keep their country code.
- The summary carries the reference, parties, facts, grounds, relief, evidence count and disclaimer — not the full notice, so the URL stays inside messaging limits.
- **Nothing is transmitted by NyayaMitra.** The anchor opens WhatsApp; the user reviews and presses send there. That third-party handoff is disclosed in the UI.

---

## ⚖️ Legal and compliance framework

| Instrument | How the product respects it |
|---|---|
| **Consumer Protection Act, 2019** | ss. 2(6), 2(7), 2(10), 2(11), 2(28), 2(34), 2(46), 2(47), 34–39, 47, 58, 69, 82–87, 89 in a closed registry; forum by pecuniary band; limitation computed from the cause of action |
| **Consumer Protection (E-Commerce) Rules, 2020** | Rules 4–6 mapped to marketplace and seller duties |
| **IT Act, 2000** | ss. 66C and 66D for identity theft and cheating by personation |
| **Bharatiya Nyaya Sanhita, 2023** | ss. 318 and 319 for cheating and impersonation |
| **DPDP Act, 2023** | Purpose-by-purpose consent (s. 6), local erasure (s. 12), grievance route (s. 13); zero-retention audio; no server-side case store |
| **Advocates Act, 1961** | s. 33 boundary: the product does not practise law, appear, or create an advocate-client relationship |

**Read the source documents:** [DPDP consent notice](legal/DPDP_CONSENT.md) · [Legal disclaimer](legal/LEGAL_DISCLAIMER.md) · [Security architecture](docs/SECURITY.md) · [Inspector report](docs/INSPECTOR_REPORT.md).

Every generated notice carries the non-advocate declaration and a statute snapshot date. Filing fees, forum practice and the merits of a case remain the user's responsibility; a licensed advocate should review anything before it is filed.

---

## 🛡️ Security and privacy

- **Zero-retention audio:** no `MediaRecorder`, no blob, no upload route, no audio in logs. Some browsers use their vendor's speech service; the consent modal says so.
- **No third-party requests from the app shell:** system fonts, no CDN, no analytics, no error tracker. The E2E suite asserts this.
- **Strict headers:** CSP limited to self plus the optional engine, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy: microphone=(self)`.
- **Hardened containers:** multi-stage builds, non-root users, read-only root filesystems, `cap_drop: ALL`, health-gated startup.
- **Erasure:** one tap removes every `nyayamitra.*` key and the service-worker caches.

Threat model and residual risks: [docs/SECURITY.md](docs/SECURITY.md).

---

## 🧰 Tech stack

| Layer | Choice |
|---|---|
| App | Next.js 15 App Router, React, TypeScript strict, Tailwind CSS, Framer Motion |
| Voice | Web Speech API behind a typed adapter, five locales, typed fallback |
| Crypto | Web Crypto SHA-256, per-file and manifest digests |
| PDF | In-house A4 writer; browser print-to-PDF for Indic scripts |
| Legal engine | TypeScript registry for the device; Django mirror for the optional cross-check |
| Packaging | Multi-stage Dockerfile, Compose with read-only services |
| Tests | Playwright (3 viewports), Django test suite, statute parity, PDF smoke |

---

## 📁 Repository structure

```text
.
├── src/app/                  App Router pages, layout, global styles
├── src/components/           VoiceOrb, QuickChips, EvidenceUploader, GrievanceCard,
│                             WhatsappButton, CountdownTracker, ConsentModal, ConfigNotice
├── src/lib/                  statutes, notice, hashing, PDF, privacy, voice, i18n
├── backend/                  optional Django engine (stateless) + 23 tests
├── legal/                    DPDP consent notice, legal disclaimer
├── docs/                     security, pitch deck + PDF, video script, submission runbook
├── scripts/                  parity check, PDF smoke, icons, deck builder
├── tests/e2e.spec.ts         Playwright, 9 tests × 3 viewports
├── Dockerfile                web image (standalone, non-root)
├── backend/Dockerfile        engine image (gunicorn, non-root)
├── docker-compose.yml        keyless default, read-only, health-gated
├── .env.example              template only; empty engine URL by default
└── public/                   manifest, service worker, icons
```

---

## ⚙️ Configuration

| Variable | Required? | Default | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | No | empty | Optional Django engine origin; empty = local-only |
| `DJANGO_SECRET_KEY` | No | ephemeral | Engine only; the frontend never needs it |
| `DJANGO_ALLOWED_HOSTS` | No | `localhost,127.0.0.1` | Engine host allowlist |
| `ENGINE_ALLOWED_ORIGIN` | No | `http://localhost:3000` | CORS origin for the optional engine |

Copy `.env.example` only to change defaults. **Never commit `.env`.**

---

## ✅ Verification

| Check | Command | Result |
|---|---|---|
| TypeScript | `bun run typecheck` | 0 errors |
| Production build | `bun run build` | success — `/` 82.6 kB route, 186 kB first load |
| Statute parity | `bun run test:statutes` | 31/31 identical (TS ↔ Python) |
| PDF writer | `bun run test:pdf` | 3 pages, 12,833 bytes, manifest present |
| End-to-end | `bun run test:e2e` | **27 passed** (9 tests × 3 viewports) |
| Django engine | `manage.py test engine` | 23 passed |
| Pitch deck | `bun run deck:pdf` | 8 pages, 19,346 bytes |

The Dockerfiles and Compose file are statically validated; the images were **not built** in the authoring environment (no Docker daemon). Run the quickstart on a Docker host before the demo. Full evidence and gaps: [docs/INSPECTOR_REPORT.md](docs/INSPECTOR_REPORT.md).

---

## ⚠️ Limitations

- Live microphone capture needs a browser with the Web Speech API and a network its speech service can reach; the typed path is always available.
- Indic-script PDFs use the browser print path, because the built-in Latin writer cannot embed glyphs without a font dependency.
- SHA-256 proves integrity from hashing time; it is not a signature or a trusted timestamp.
- Statute data is a dated snapshot (`2026-11-29`) and needs periodic human review.
- The 15-day tracker follows the notice's response window; the Act does not mandate a 15-day notice.
- The optional Django engine was not exercised against a live frontend in this environment.

---

## 📦 Submission assets

| Asset | Path |
|---|---|
| Pitch deck source / PDF | `docs/PITCH_DECK.md` · `docs/NyayaMitra-Pitch-Deck.pdf` |
| 3-minute demo script | `docs/VIDEO_SCRIPT.md` |
| Submission runbook | `docs/SUBMISSION.md` |
| Inspector evaluation | `docs/INSPECTOR_REPORT.md` |
| Security architecture | `docs/SECURITY.md` |
| DPDP consent / disclaimer | `legal/DPDP_CONSENT.md` · `legal/LEGAL_DISCLAIMER.md` |

<div align="center">

**Built for Scaler Build for Bharat, Round 2 · November 2026**

*Speak once. Walk out with a notice.*

</div>
