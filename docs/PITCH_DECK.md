# NyayaMitra AI — Pitch Deck

> **8 slides · Scaler Build for Bharat, Round 2 · November 2026**
> Export target: A4/16:9 PDF, ≤ 10 MB, ≤ 30 pages. A pre-built PDF is committed at
> `docs/NyayaMitra-Pitch-Deck.pdf`; regenerate with `bun run deck:pdf`.
> Speaker notes live in the `>` blocks and are deliberately excluded from the PDF build.

## Slide 1 — Speak once. Walk out with a notice.
### NyayaMitra AI
- Voice-first consumer grievance and legal redressal for India.
- One voice note becomes a Consumer Protection Act, 2019 legal notice, a National Consumer Helpline complaint, and a SHA-256 sealed evidence pack.
- Runs offline in five languages. No account, no evidence upload, no API key.
- Built for Scaler Build for Bharat, Round 2 · November 2026.

> **Open cold.** Do not explain the architecture yet. Say the product name, the one-line promise, and move to the problem. The title slide should be on screen for under 15 seconds.

## Slide 2 — The remedy exists. The path does not.
- 22.7 lakh cybercrime incidents were reported on the NCRP in 2024; 19.2 lakh were financial-fraud complaints, with ₹22,848 crore reported lost. (MHA, Lok Sabha Q.344, 22 July 2025)
- Only 1.02 lakh cybercrime cases were registered by police in 2024 (NCRB) — reporting and legal remedy are disconnected.
- The consumer remedy is real: Consumer Protection Act 2019 s. 35 (filing), s. 39 (refund, replacement, compensation), s. 69 (two-year limitation). It is also English-first, court-formatted and intimidating.
- Meena, 34, Kochi: paid ₹12,499 for a washing machine that never arrived; the seller stopped replying.
- Raman, 68, Chennai: a fake customer-care agent took an OTP and ₹40,000; he does not know whether to call the bank, the police or a consumer forum.
- The brief's "1.5M+ annual digital-fraud victims" is a conservative floor, not a ceiling.

> **Slow down on the numbers.** Name the source and the year. The point is not that fraud is large — everyone knows that. The point is that a statutory remedy exists and almost nobody reaches it, because drafting is the bottleneck.

## Slide 3 — One voice note, four statutory outputs.
- Speak or type in English, Hindi, Malayalam, Tamil or Telugu; edit the transcript before anything is generated.
- A deterministic classifier maps the facts to a closed registry of provisions — no generated section numbers, ever.
- The app drafts a first-person legal notice with parties, facts, grounds, relief, limitation date, forum and evidence index.
- A National Consumer Helpline draft and a print-ready PDF are produced from the same facts.
- Evidence is hashed with SHA-256 on the device; the resulting manifest is printed into the notice.

> **Demo anchor.** If you show one thing, show the transition from a spoken sentence to the statutory grounds card. That is the product.

## Slide 4 — Voice-first, multilingual, and local by default.
- Frontend: Next.js 15 App Router, React 19, TypeScript strict, Tailwind CSS, Framer Motion, installable PWA.
- Voice: browser Web Speech API at en-IN, hi-IN, ml-IN, ta-IN and te-IN, behind a typed adapter with a typed-text fallback.
- Legal engine: a shared closed registry rendered twice — TypeScript for on-device drafting, Django for the optional server check — with a build-time parity test.
- Trust: Web Crypto SHA-256, localStorage only, one-tap erasure, no case database, no upload endpoint.
- Delivery: multi-stage Docker images, read-only non-root containers, keyless `docker compose up`, health-gated startup.
- Design: #0F172A deep indigo, #F59E0B saffron gold, obsidian glassmorphism; verified at 375, 768 and 1440 px with AAA body contrast.

> **One diagram, one sentence per layer.** Judges remember "statute registry rendered twice with a parity test" far more than a framework list.

## Slide 5 — Compliance is the moat, not the paperwork.
- Consumer Protection Act 2019: ss. 2(6), 2(11), 2(47), 34, 35, 39, 47, 58, 69, 82–87, 89, plus the E-Commerce Rules 2020.
- IT Act 2000 ss. 66C and 66D, with BNS 2023 ss. 318 and 319, for impersonation and online cheating.
- DPDP Act 2023: granular purpose-by-purpose consent (s. 6), local erasure (s. 12), grievance route (s. 13), zero-retention audio.
- Advocates Act 1961 s. 33: the product never practises law; the non-advocate disclaimer appears in the app, in every generated notice, and in the repository.
- Limitation is computed from the cause of action; forum tier is chosen from the claimed amount under the 2021 pecuniary rules.

> **This is where you win.** Most legal-tech demos hand a model a prompt and hope. Show the closed registry and the parity test instead.

## Slide 6 — Trust architecture and third-party dependency risk.
- Zero-retention audio: no MediaRecorder, no audio blob, no upload, no log; the consent modal discloses that some browsers use their vendor's speech service.
- No third-party requests from the app shell: system fonts, no CDN, no analytics, no error tracker; CSP allows only the app and the optional engine.
- No LLM dependency: drafting is deterministic, so there is no per-request cost, no prompt-injection surface and no data processor holding grievances.
- Dependency risks and mitigations: browser speech vendor (typed fallback and pluggable engine), Next/React supply chain (committed lockfile, frozen installs, five runtime packages), Django surface (no admin, no auth, no database), statutory drift (dated snapshot, parity test, quarterly review), hosting lock-in (single self-hostable container).
- Evidence hashing proves integrity from collection time; it is not a signature or a trusted timestamp, and the documentation says so.

> **Name the risks before a judge does.** The strongest slide in a legal-AI pitch is the one that says what the product cannot prove.

## Slide 7 — Go to market: reach the people the form excludes.
- Wedge: regional-language consumers with ₹5,000–₹50,000 losses, and the legal-aid clinics and NGOs already serving them.
- Channels: referrals from NCH 1915, e-Daakhil and cybercrime 1930 workflows; District Legal Services Authorities; consumer NGOs; Common Service Centres; bank and telecom help desks.
- Distribution: a shareable link that installs as a PWA, works offline, and can run in assisted-kiosk mode with a volunteer at the keyboard.
- Model: free for consumers, always. Paid partner console (aggregated, anonymised case analytics) and an API for legal-aid organisations. User data is never sold.
- North-star metrics: median time-to-notice, notices generated per week, PDF completion rate, NCH or Commission escalation rate.

> **Do not claim partnerships you do not have.** Say "pilot targets" and name the category. Credibility compounds.

## Slide 8 — Launch plan, metrics and the ask.
- Next 30 days: pilot with one legal-aid clinic or consumer NGO; 50 real grievances; instrument time-to-notice and completion.
- 90 days: assisted-kiosk mode, Malayalam and Tamil QA with native speakers, partner console prototype, quarterly statute review.
- 6 months: 10,000 notices, three state-level pilots, independent legal review of the registry, security audit of the containers.
- Metrics that decide the next rupee: completion rate, time-to-first-notice, evidence manifests created, escalation-to-filing rate.
- Ask: pilot partners with case volume, a legal reviewer for the statute registry, and mentorship on state-level distribution.

> **Close on the ask.** End with the live demo link and the repository, not with a generic "thank you".

## Sources and assumptions

- Ministry of Home Affairs, Lok Sabha Unstarred Question No. 344, 22 July 2025 (NCRP incidents 2022–2024; CFCFRMS recovery figures).
- Ministry of Home Affairs / PIB, 11 February 2026: NCRP financial-fraud complaints and amounts reported, 2021–2025.
- NCRB `Crime in India` 2024: 1,01,928 cybercrime cases registered.
- Consumer Protection Act 2019, Consumer Protection (E-Commerce) Rules 2020, IT Act 2000, BNS 2023, DPDP Act 2023, Advocates Act 1961 — verified against India Code on 29 November 2026.
- The 1.5M+ figure in the brief is retained as a conservative floor; official 2024 financial-fraud complaint counts are higher.
- Cost, pilot and adoption targets are planning assumptions, not measured results.
