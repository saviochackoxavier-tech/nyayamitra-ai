# Final Submission Runbook

**Deadline:** 30 November 2026, 11:59 PM IST
**Programme:** Scaler Build for Bharat, Round 2
**Status:** code, tests and packaging assets complete — repository and video are the remaining actions

This file is the single checklist for the last day. It contains **no secrets** and can be
committed to the public repository.

---

## 1. Deadline schedule (IST)

| Time | Task | Owner action |
| --- | --- | --- |
| 09:00 | Code freeze; run the verification block in §5 | paste results into the dashboard notes |
| 10:00 | Record the demo following `docs/VIDEO_SCRIPT.md` | one or two takes, 1080p |
| 12:00 | Upload to YouTube; set visibility; verify in incognito | copy the URL |
| 14:00 | Confirm the deck PDF (already generated) and upload | `docs/NyayaMitra-Pitch-Deck.pdf` |
| 16:00 | Create the public GitHub repo and push | §2 |
| 18:00 | Fill the link tracker (§4) and submit on the dashboard | §7 |
| 21:00 | Buffer: re-check links from a signed-out browser | — |
| 23:59 | **Hard deadline** | — |

Do not leave the first push to 23:00. A public-repo mistake (missing lockfile, committed `.env`)
takes time to correct.

---

## 2. Repository setup

### 2.1 Create it

- **Name:** `nyayamitra-ai`
- **Description:** `Voice-first consumer grievance and legal redressal PWA for India — Consumer Protection Act 2019, DPDP consent, SHA-256 evidence, keyless Docker.`
- **Visibility:** **Public**
- **Topics:** `consumer-protection`, `legaltech`, `india`, `dpdp`, `pwa`, `nextjs`, `django`, `tailwindcss`, `web-crypto`, `docker`
- Do **not** initialise with a README, `.gitignore` or licence on GitHub — they already exist here.

### 2.2 First commit and push (exact sequence)

The repository **does not exist yet** (checked 29 November 2026), so create it as part of the
push. The GitHub CLI is installed on this machine; the web fallback is below.

Run from the project root (`package.json` and `docker-compose.yml` must be present).

```bash
# 0. Preflight: correct directory, GitHub session
pwd
ls package.json docker-compose.yml
gh auth status

# 1. Initialise, identify, stage, commit
git init -b main
git config user.name "saviochackoxavier-tech"
git config user.email "232414223+saviochackoxavier-tech@users.noreply.github.com"

git add -A
git status --short            # confirm no .env, node_modules, .next, .freebuff, .venv

git commit -m "$(cat <<'EOF'
feat: NyayaMitra AI production release for Scaler Build for Bharat Round 2

Voice-first CPA 2019 redressal PWA with keyless local mode, on-device
SHA-256 evidence sealing, DPDP consent and erasure, WhatsApp dispatch,
quick-start templates and a 15-day notice-window tracker.

Generated with Codebuff 🤖
Co-Authored-By: Codebuff <noreply@codebuff.com>
EOF
)"

# 2. Create the PUBLIC repository and push in one step
gh repo create nyayamitra-ai --public --source=. --remote=origin --push

# 3. Verify
git remote -v
git log --oneline -1
gh repo view nyayamitra-ai --web
```

**Web fallback** (if `gh` is unavailable): create an **empty public** repository at
<https://github.com/new> named `nyayamitra-ai` — no README, no `.gitignore`, no licence — then:

```bash
git remote add origin https://github.com/saviochackoxavier-tech/nyayamitra-ai.git
git branch -M main
git push -u origin main
```

If the push is rejected because the remote already has commits, run
`git pull --rebase origin main` and push again. Never force-push on the first submission.

### 2.3 What must NOT be pushed

`.gitignore` already excludes these; confirm with `git status --short` before committing:

- `.env`, `.env.local` and any `.env.*` except `.env.example`
- `node_modules/`, `.next/`, `test-results/`, `playwright-report/`, `*.tsbuildinfo`
- `backend/.venv/`, `__pycache__/`, `db.sqlite3`
- `.freebuff/` (local tool metadata)
- Any screenshot or recording containing real personal data

### 2.4 Verify the public repo

1. Open the repository URL in a **signed-out incognito window** — it must load without login.
2. Confirm the root shows `README.md`, `Dockerfile`, `docker-compose.yml`, `.env.example`.
3. Confirm `docs/NyayaMitra-Pitch-Deck.pdf` opens from the GitHub file view.
4. Clone it somewhere fresh and run the keyless path:

```bash
git clone https://github.com/saviochackoxavier-tech/nyayamitra-ai.git
cd nyayamitra-ai
docker compose up --build     # must boot with no .env and no keys
```

---

## 3. Asset inventory

| Deliverable | Path | Status |
| --- | --- | --- |
| Repository landing page | `README.md` | ready |
| Pitch deck text (8 slides) | `docs/PITCH_DECK.md` | ready |
| Pitch deck PDF (8 pages, 16:9) | `docs/NyayaMitra-Pitch-Deck.pdf` | generated, < 10 MB |
| Demo script (2:52) | `docs/VIDEO_SCRIPT.md` | ready |
| Submission runbook | `docs/SUBMISSION.md` | this file |
| DPDP consent notice | `legal/DPDP_CONSENT.md` | ready |
| Legal disclaimer | `legal/LEGAL_DISCLAIMER.md` | ready |
| Security architecture | `docs/SECURITY.md` | ready |
| Inspector evaluation | `docs/INSPECTOR_REPORT.md` | ready |
| Docker orchestration | `Dockerfile`, `backend/Dockerfile`, `docker-compose.yml` | ready, statically validated |
| Environment template | `.env.example` | ready, keyless defaults |
| UI screenshots | `docs/screenshots/01-voice-orb.png`, `02-evidence-vault.png`, `03-notice-timeline.png` | captured, embedded in README |
| Video file (MP4) | outside the repo | record on 30 Nov |

Regenerate the deck after any text change:

```bash
bun run deck:pdf
# Deck PDF OK: 8 pages, 5x.x KB -> docs/NyayaMitra-Pitch-Deck.pdf
```

---

## 4. Link tracker (fill before submitting)

| Field | Value |
| --- | --- |
| Public GitHub repository | `https://github.com/saviochackoxavier-tech/nyayamitra-ai` |
| YouTube demo (≤ 3 min) | `https://youtu.be/<id>` |
| Pitch deck PDF | `docs/NyayaMitra-Pitch-Deck.pdf` (upload the same file) |
| Live deployment (optional) | `https://<your-app>.vercel.app` or `https://<your-app>.onrender.com` |

Optional deployment note: the PWA is static-first, so Vercel works without configuration. Set
`NEXT_PUBLIC_API_BASE_URL` only if the Django engine is also hosted; otherwise leave it empty and
the app stays in keyless local mode.

---

## 5. Pre-submission verification (paste into the dashboard if asked)

```bash
bun install
bun run typecheck          # expect: no output, exit 0
bun run test:statutes      # expect: 31 provisions identical
bun run test:pdf           # expect: PDF smoke OK, 3 pages
bun run build              # expect: success, / static
bun run test:e2e           # expect: 18 passed
cd backend && python manage.py test engine -v 2   # expect: 23 tests OK
```

Current results on the authoring machine: typecheck 0 errors, build success (`/` 79 kB route,
182 kB first load), statute parity 31/31, PDF smoke 3 pages, Playwright **18/18**, Django **23/23**.
Docker images were **not executed** there (no Docker daemon); the Dockerfiles and compose were
statically validated. Run `docker compose up --build` on a Docker host before the demo and record
the banner.

---

## 6. Judge Q&A preparation

| Question | Short answer |
| --- | --- |
| Is this legal advice? | No. Self-help drafting. No advocate-client relationship; Advocates Act s. 33 is cited in the app, the notice and the repository. |
| How do you stop hallucinated sections? | A closed registry of 31 provisions, rendered in TypeScript and Python, with a build-time parity test. The notice can only emit registered references. |
| What happens without API keys? | Everything works. Drafting is deterministic and on-device; only the optional server cross-check is disabled, and the banner says so. |
| Where is the evidence stored? | Nowhere. Files are read locally for SHA-256 and dropped; only name, size and digest are kept, and erasure clears them. |
| How is audio handled? | No recording, no blob, no upload. The browser may use its vendor's speech service; that is disclosed in the consent modal. |
| How does this scale? | Static-first hosting, no per-request LLM cost, optional stateless engine. Marginal cost is hosting, not inference. |
| What is the biggest risk? | Statutory drift and over-reliance on generated drafts. Mitigated by a dated snapshot, parity tests, prominent disclaimers and a planned legal review. |

---

## 7. Dashboard submission steps

1. Open the Scaler dashboard submission form for Build for Bharat, Round 2.
2. Paste the **public GitHub URL**; open it once in incognito to confirm.
3. Paste the **YouTube URL**; confirm playback and that the runtime is under 3:00.
4. Upload `docs/NyayaMitra-Pitch-Deck.pdf`; confirm the form accepts it (8 pages, well under 10 MB).
5. Add the optional live URL only if it loads in incognito in under 5 seconds.
6. Submit, then screenshot the confirmation page and keep the receipt.
7. Re-open the submission before 23:00 to confirm the links still resolve.

---

## 8. If something goes wrong

| Problem | Fallback |
| --- | --- |
| Docker image fails to build on the demo machine | `bun install && bun run build && bun run start`; the keyless banner is identical |
| Microphone denied during recording | type the grievance at 0:42; say “typed fallback”, keep the same timestamps |
| YouTube processing is slow | upload as Unlisted early (12:00); processing finishes well before the deadline |
| Deck PDF opens blank | regenerate with `bun run deck:pdf`; verify page 1 shows the title slide |
| Push rejected for large files | check `git status`; `node_modules/`, `.next/` and `.venv/` must be ignored |
| Repo accidentally private | Settings → General → Danger Zone → Change visibility → Public |
