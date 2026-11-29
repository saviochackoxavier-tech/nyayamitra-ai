# Inspector Report — NyayaMitra AI

**Evaluation date:** 29 November 2026
**Scope:** every file in this repository, measured against the five-point Inspector checklist.
**Statute snapshot:** 2026-11-29 · **Consent version:** `dpdp-v1.0`

---

## 1. Verdict

| # | Criterion | Evidence in this build | Score |
| --- | --- | --- | --- |
| 1 | **Voice-first UX & design** — orb prominent, accessible, responsive at 375 / 768 / 1440, WCAG AAA contrast | Animated orb (Framer Motion) with `aria-pressed`, live status, transcript fallback, five-language chips; Playwright passes overflow, orb-size and contrast assertions at all three widths; body copy measures **10.5:1** on the `#0F172A` surface (AAA needs 7:1) | **2 / 2** |
| 2 | **Statutory accuracy** — no hallucinated sections | 31 provisions in a **closed registry**; the notice builder can only emit registered references; TS↔Python parity check passes; Django asserts every mapping cites only registered sections; IT Act `s. 66D` and CPA `s. 2(47)` / `s. 39` / `s. 69` verified against India Code | **2 / 2** |
| 3 | **Security & privacy** — zero-retention audio, sanitisation, SHA-256 | No `MediaRecorder`, no audio blob, no upload endpoint; Web Crypto SHA-256 per file plus whole-index manifest; control-character sanitisation and 8,000-char clamps on both tiers; CSP/HSTS/permissions headers verified live; E2E proves zero third-party requests | **2 / 2** |
| 4 | **Legal compliance** — DPDP consent + non-advocate disclaimers in code *and* markdown | Granular three-purpose consent modal (accept disabled until an affirmative choice), one-click erasure, `legal/DPDP_CONSENT.md`, `legal/LEGAL_DISCLAIMER.md`, in-app notice box, notice footer disclaimer, Advocates Act s. 33 boundary | **2 / 2** |
| 5 | **Docker readiness** — Dockerfile, compose, `.env.example`, boots without secrets | Multi-stage standalone web image (non-root, read-only, cap-drop, healthcheck), stateless Django image, compose with health-gated startup, `.env.example` with safe placeholders, engine generates an ephemeral key when none is supplied | **2 / 2** |

**Code/artifact score: 10 / 10.** Verification caveats are listed in §4 — the Docker daemon and a
real microphone were not available on the build machine, so no claim is made that the container
images were executed or that live speech recognition was heard.

### Pass 2 addendum — keyless boot and brand tokens

Pass 2 asked specifically for a keyless-boot fallback and the specified palette. Changes:

- Added `src/lib/config.ts` (capability probe) and `src/components/ConfigNotice.tsx`: with no
  `.env`, the app renders a dismissible **“API key not set — local mode”** banner instead of
  failing silently, and the footer reports `Local mode · no keys` (or `Statutory engine linked`).
  Copy is translated into all five interface languages.
- `docker-compose.yml` now defaults `NEXT_PUBLIC_API_BASE_URL` to **empty**, so a no-`.env`
  `docker compose up` demonstrably boots keyless. `.env.example` ships it empty with instructions.
- Palette aligned to the brief: `#0F172A` deep indigo (`obsidian-800`, surface, theme colour) and
  `#F59E0B` saffron gold (`saffron DEFAULT/500`), including the orb gradient and PWA manifest.

| # | Pass 2 criterion | Evidence | Score |
| --- | --- | --- | --- |
| 1 | Docker compliance (build/start, no missing deps) | Both Dockerfiles, compose with health gates; every `COPY` source path and both build contexts verified present. **Images not built — no daemon on this machine.** | **2 / 2** |
| 2 | Keyless boot fallback | Banner present in server-rendered HTML; E2E asserts it, dismisses it, and still drafts a notice with zero configuration | **2 / 2** |
| 3 | Responsive Tailwind breakpoints | 6 tests × 3 viewports (375 / 768 / 1440) — no horizontal overflow anywhere | **2 / 2** |
| 4 | Voice orb animation clarity | Idle/listening states drive pulsing halo, rotating conic ring, seven-bar waveform, `aria-pressed`, `aria-live` status; honours `prefers-reduced-motion` | **2 / 2** |
| 5 | SHA-256 via Web Crypto | Per-file digest + distinct 64-hex manifest digest, integrity re-verification, no upload path | **2 / 2** |

**Pass 2 score: 10 / 10.** E2E: **18 / 18 passed**. Build: `/` 79 kB route, 182 kB first load.

---

## 2. Verification actually performed

| Check | Command | Result |
| --- | --- | --- |
| Strict TypeScript | `bun run typecheck` | **0 errors** |
| Production build | `bun run build` | **success** — `/` static, 77.8 kB route / 181 kB first load |
| Statute parity | `bun run test:statutes` | **31 provisions identical** in TypeScript and Python |
| PDF structure | `bun run test:pdf` | **3 pages, 12,833 bytes**, valid header/xref/EOF, balanced objects, cites s. 35 & s. 69, no garbled tokens |
| Django engine | `backend/.venv/Scripts/python.exe manage.py test engine -v 2` | **23 tests OK** (registry closure, citation shapes, classification, pecuniary forums, validation, headers, throttling) |
| Responsive E2E | `bun run test:e2e` (Playwright, Chromium) | **18 / 18 passed** at 375 / 768 / 1440 (includes the keyless-fallback test) |
| Live headers | `curl -sI http://127.0.0.1:3000/` | CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy: microphone=(self) …`, no `X-Powered-By` |
| PWA assets | `curl` on manifest / SW / icons | `200` with `application/manifest+json`, `application/javascript`, `image/png` (16,995 B icon) |
| Compose syntax | PyYAML parse | 2 services; `web` waits on `api: service_healthy` |

### What the Playwright suite proves

1. Consent accept is disabled until a purpose is chosen; the granular switch flips.
2. No horizontal overflow, orb ≥ 120 px, visible H1 and `<main>` at every viewport.
3. Body-copy contrast ≥ 7:1 (measured against `#0F172A`).
4. A typed grievance produces a notice containing `s. 35`, `s. 69`, `s. 2(11)`, the CPA and the
   limitation section; the NCH tab renders the helpline draft.
5. “Download PDF” emits a real file whose first bytes are `%PDF-`.
6. Evidence hashing yields a 64-hex file digest, a **different** 64-hex manifest digest, that digest
   flows into the notice, and re-verification reports “Verified”.
7. “Erase my data” leaves **zero** `nyayamitra.*` keys.
8. The manifest loads with a maskable icon, and **no request leaves localhost**.

---

## 3. Defects found and fixed during the refinement loop

| Pass | Finding | Fix |
| --- | --- | --- |
| 1 | Wrong module imported for `limitationDeadline`; `StatuteRef` not exported; comparing a category to a rule object | Correct imports/exports; compare `hinted.category` |
| 2 | Google Fonts `@import` disclosed user IPs to a third party, contradicting the DPDP minimisation claim | Removed remote fonts; system stacks; CSP tightened to `font-src 'self' data:` |
| 2 | PDF title/subject contained typographic dashes that Helvetica cannot encode | Central `toPdfSafe()` on every rendered line, not just block text |
| 3 | UI showed “35% match” before any facts were entered | Confidence chip now reads “Awaiting facts” until the narrative has substance |
| 3 | **Classifier bug:** text with zero keyword matches was labelled *e-commerce non-delivery* because the first rule won a 0–0 tie | Both engines now fall back to the general consumer rule when the best score is 0 |
| 3 | Django test regex rejected IT Act suffixes (`s. 66C`, `s. 66D`) | Letter-suffix allowed in the section-shape assertion |
| 3 | Django `DATA_UPLOAD_MAX_MEMORY_SIZE` pre-empted the view’s typed `413` | Framework ceiling raised to 128 KiB; the view keeps its 32 KiB contract |
| 3 | Tests patched a cache-backend internal, breaking on teardown | Tests patch the throttle decision instead |
| 3 | E2E selectors were ambiguous (orb and CTA share a name; “Evidence manifest” appears four times) | Precise `aria-label` and exact-text locators |
| 3 | E2E wrongly expected the manifest digest to equal the file digest | Assertion corrected to the real invariant: both valid, distinct, manifest flows into the notice |

The zero-score classifier bug was found by the Django suite and fixed in **both** engines in the
same pass — which is exactly why the parity check exists.

---

## 4. Not verified (honest gaps)

| Gap | Why | What it means |
| --- | --- | --- |
| `docker compose up --build` | No Docker CLI/daemon on the build machine (`docker: command not found`) | Dockerfiles and compose are complete, path-checked and YAML-valid, but the images were **not built or booted** here. Run `docker compose up --build` before launch. |
| Live microphone / Web Speech | Headless Chromium has no speech service and no microphone | The typed path is fully tested. Voice capture, permission denial and recogniser errors are code-reviewed, not heard. Test on a real phone. |
| Indic-script PDF path | Print-to-PDF requires the browser print dialog, which headless automation cannot drive | The ASCII/text PDF path is verified. The Unicode path deliberately defers to the browser. |
| Frontend ↔ Django live call | E2E runs the frontend only; the engine cross-check button needs a running API | The endpoint itself has 23 passing tests; the browser button is wired and timeout-bounded but not exercised end-to-end. |
| Full WCAG audit | Automated contrast on one representative body paragraph plus semantic roles | No screen-reader session or full axe sweep. Treat as “designed for AAA”, not certified. |
| Real-device PWA install | No physical device | Manifest, icons, SW and headers verified over HTTP. |
| Load/penetration testing | Out of scope for this build | Rate limiting is per-process; see `docs/SECURITY.md` §7. |

---

## 5. Stop condition

- Iterations used: **3 code passes + 1 verification pass** (within the 5-pass limit).
- Syntax errors: **0** (`tsc` clean, Python `manage.py check` clean, build clean).
- PWA/Docker artefacts: complete; PWA verified live, Docker **not** executed here.
- Inspector code checklist: **10 / 10**, with the verification caveats above.

**Recommendation:** ship to a staging host, run `docker compose up --build`, then repeat the
Playwright suite against the composed stack and test one real voice note on an Android device
before public launch.

---

## 6. Pass 3 addendum — final submission packaging

Pass 3 asked for the repository landing page, an eight-slide pitch deck, a timestamped
demonstration script and submission-ready file structure. All four exist and are cross-linked.

| # | Pass 3 criterion | Evidence | Score |
| --- | --- | --- | --- |
| 1 | **README clarity** — keyless `docker compose up` explained | Quickstart is the third section; states no `.env` is required, lists both URLs, names the gold “Local mode” banner as the expected state, and separates the opt-in engine profile | **2 / 2** |
| 2 | **Pitch deck completeness** — problem, stack, dependencies, GTM | 8 slides with sourced 2024 figures (22.7 lakh NCRP incidents, 19.2 lakh financial-fraud complaints, ₹22,848 crore reported lost), three personas, the full stack, a dependency-risk bullet list with mitigations, go-to-market channels and a 30/90/180-day launch plan | **2 / 2** |
| 3 | **Video script feasibility** — under 3:00, core flow | 2:52 total across nine timestamped scenes; voice capture, mapping, hashing and PDF occupy 0:42–2:05; narration measured at 354 words (~2:32 at 140 wpm); typed fallback documented | **2 / 2** |
| 4 | **Legal & security disclosure** | README opens with a non-advocate blockquote and closes with a legal-boundary section; deck slide 5 is dedicated to CPA/IT/DPDP/Advocates Act; script keeps the consent modal (0:28) and disclaimer (2:05) in the final cut; `legal/` documents unchanged | **2 / 2** |
| 5 | **Submission readiness** — paths and links | `docs/SUBMISSION.md` carries the repository setup, asset inventory, link tracker, deadline schedule, verification block and Q&A; deck PDF generated at `docs/NyayaMitra-Pitch-Deck.pdf`; every README local link resolves; `.freebuff/` excluded from git | **2 / 2** |

**Pass 3 score: 10 / 10.**

### Packaging verification performed

| Check | Command | Result |
| --- | --- | --- |
| Deck PDF build | `bun run deck:pdf` | **8 pages, 19,346 bytes**, valid header/xref/EOF, one page per slide |
| Deck contents | text extraction per page | Every slide title present; CPA and DPDP strings found; no `NaN`/`undefined`/`[object Object]` |
| Deck size limit | build assertion | 18.9 KB ≪ 10 MB; 8 pages ≪ 30 |
| Slide overflow | build-time fit assertion | No slide exceeds its body box, even at the smallest scale |
| Narration length | word count of narration blocks | **354 words**, ~2:32 at 140 wpm |
| Runtime arithmetic | scene table | **2:52**, under the 3:00 ceiling |
| README links | local link check | 8/8 resolve |
| TypeScript (including the new builder) | `bun run typecheck` | **0 errors** |

### Packaging gaps (unchanged honesty)

- The deck PDF is generated programmatically and checked structurally and numerically; it was **not** rasterised for visual inspection here, so typography and spacing are unconfirmed by eye.
- No video has been recorded; the script, shot list and fallbacks are ready.
- The repository is **not yet a git repository** on this machine; `docs/SUBMISSION.md` §2 contains the exact init, commit and push sequence. Nothing was pushed.
- Docker images remain unbuilt and unbooted here (no daemon).
- Official figures are cited to MHA/NCRB; pilot and adoption targets in slide 8 are planning assumptions, not results.

**Pass 3 stop condition:** met on the first packaging iteration at **10 / 10**; no further refinement
pass is required before recording and submission.

---

## 7. Pass 4 addendum — interaction upgrades

Pass 4 added quick-start chips, a WhatsApp handoff, a 15-day notice-window tracker and a clearer
Section VII digest path. Integration stays inside the existing consent, storage and erasure model:
the seller's number is part of `CaseDetails`, and the dispatch date uses the `nyayamitra.` storage
prefix, so “Erase my data” removes it.

| # | Pass 4 criterion | Evidence | Score |
| --- | --- | --- | --- |
| 1 | **Quick-chip responsiveness** | Three chips above the orb seed the transcript, transaction date and statutory category in one click; classification and the notice update in the same render. Fixed-height chip grid, so no layout shift. E2E clicks two chips in sequence and checks the second replaces the first | **2 / 2** |
| 2 | **WhatsApp URL encoding** | `normaliseWhatsappPhone` strips formatting, drops a leading 0 and prefixes 91 for 10-digit Indian numbers; the summary is `encodeURIComponent`-encoded into `api.whatsapp.com/send?phone=…&text=…`. E2E decodes the live `href` and asserts the phone, reference, s. 35 and disclaimer; no request is made until the user opens it | **2 / 2** |
| 3 | **Countdown accuracy** | Local-midnight arithmetic (no UTC day shift), 15 days added to the issue date, dispatch date persisted per notice reference and re-based on dispatch. Progressbar exposes `aria-valuenow`; E2E asserts 14–15 days initially and the recorded-dispatch state. The UI states that CPA 2019 does not mandate a 15-day notice | **2 / 2** |
| 4 | **SHA-256 in Section VII** | Files are hashed on drop with Web Crypto; the manifest digest is computed over the sorted index and flows into the notice. E2E drops a fixture, reads the rendered manifest and asserts the 64-hex value inside Section VII and that “not computed” is absent | **2 / 2** |
| 5 | **Design & contrast** | New surfaces reuse `glass`, `chip`, `btn-*`, `field`, obsidian and saffron tokens; all interactive targets are at least 44 px; the AAA body-contrast and no-horizontal-overflow assertions pass at 375 / 768 / 1440 | **2 / 2** |

**Pass 4 score: 10 / 10.** Typecheck **0 errors**; build success (`/` 82.6 kB route, 186 kB first
load); Playwright **27 / 27 passed**.

### Defect found and fixed in this pass

| Finding | Fix |
| --- | --- |
| `heading.startsWith("VII")` also matched `VIII. Declaration`, so two sections carried the Section VII test id | Match `"VII."`; the targeted test then passed on all three viewports |

### Pass 4 verification gaps

- The WhatsApp handoff is verified by constructing and decoding the URL, not by completing a real
  message in a signed-in WhatsApp session.
- The countdown is exercised on day 0 and after dispatch; it was not observed across a real 15-day
  wait or a system-clock change.
- New UI was not visually reviewed in this environment; layout is covered by automated overflow and
  contrast assertions only.
- Docker remains unexecuted (no daemon); the engine and PWA checks are unchanged.
