# 3-Minute Demo Video Script

**Target runtime:** 2:52 (hard ceiling 3:00)
**Resolution:** 1920×1080, 30 fps · **Audio:** clean voice-over, no music
**Product:** NyayaMitra AI · keyless local mode, all data fictional
**Script status:** final, ready to record

---

## 1. Pre-flight checklist (10 minutes)

- [ ] Start the app **keyless**: `docker compose up --build`, or `bun install && bun run dev`.
- [ ] Confirm the banner reads **“API key not set — local mode”**. This is a feature shot, not an error.
- [ ] Open Chrome at **1440×900**, zoom 100%, bookmarks bar hidden, one tab only.
- [ ] Press **Erase my data** so the DPDP consent modal appears on the first take.
- [ ] Prepare `invoice-1187.pdf` on the desktop (any one-page PDF; fictional).
- [ ] Microphone test in Chrome; grant the permission before recording.
- [ ] Turn on Do Not Disturb; close Slack, mail and notifications.
- [ ] Use **fictional data only**: “Asha Ramesh”, “QuickBuy Marketplace Pvt Ltd”, ₹12,499.
- [ ] Enable a cursor highlight (Screen Studio / OBS “highlight cursor”). Do not speed up the page.
- [ ] Record in one take if possible; the flow is designed to be continuous.

> If speech recognition is unavailable in the recording browser, **type** the grievance when the
> script reaches 0:42. Say: “Same flow with the typed fallback.” Never stage a fake listening state.

---

## 2. Shot-by-shot script

### 0:00 — 0:12 · Cold open (hero, no cursor movement)

**On screen:** the hero, headline “Speak once. Walk out with a notice.”, the gold orb below the fold on scroll.
**Caption:** `22.7 lakh cybercrime reports in 2024. Most never become a consumer complaint.`

**Narration:** Every year, more than twenty-two lakh Indians report a cybercrime. A consumer remedy exists under the Consumer Protection Act, but it is written in English, in court format, and almost nobody can draft it alone.

### 0:12 — 0:28 · The product, with the keyless banner visible

**On screen:** scroll to the workspace. Point at the gold “Local mode” banner, then the hero stats.
**Caption:** `No account · no API key · no evidence upload`

**Narration:** This is NyayaMitra AI. One voice note becomes a legal notice, a National Consumer Helpline complaint, and a sealed evidence pack. It runs in local mode with zero API keys — that banner is the entire configuration.

### 0:28 — 0:42 · DPDP consent

**On screen:** the consent modal. Hover the three switches; tick the statutory-mapping purpose only. Click **Agree and continue**.
**Caption:** `DPDP Act 2023 · three separate purposes · nothing pre-ticked`

**Narration:** Before anything is processed, granular consent under the DPDP Act: three separate purposes, none pre-ticked. NyayaMitra never records audio, and one tap erases everything it keeps.

### 0:42 — 1:05 · Voice capture

**On screen:** click the orb. Speak the Hindi line below. Let the waveform run for three seconds, then stop. The editable transcript fills the textarea.
**Caption:** `हिन्दी → transcript → editable text`

**Narration (spoken by you, as the demo user):** मैंने तीन नवंबर को एक ऑनलाइन विक्रेता को वॉशिंग मशीन के लिए बारह हज़ार चार सौ निन्यानवे रुपये दिए। सामान नहीं आया और रिफ़ंड से मना कर दिया गया।

**Narration (voice-over):** I speak in Hindi. The browser turns it into editable text; NyayaMitra stores zero bytes of audio. I correct the amount to twelve thousand four hundred ninety-nine rupees, and keep going.

### 1:05 — 1:22 · Statutory mapping

**On screen:** click **Map my grievance**. Scroll the “Provisions relied on” card slowly; pause on `s. 35`, `s. 2(11)`, `s. 39`, `s. 69`.
**Caption:** `Closed registry · 31 provisions · no invented sections`

**Narration:** The facts map to the Consumer Protection Act: deficiency in service, the right to file, refund with interest, and the two-year limitation under section sixty-nine. Every section comes from a closed, verified registry.

### 1:22 — 1:42 · Evidence sealing

**On screen:** drop `invoice-1187.pdf` into the evidence vault. Show the 64-character digest, then the different manifest digest. Click **Verify integrity**; show “Verified”.
**Caption:** `SHA-256 on-device · manifest seals the whole set`

**Narration:** I add the invoice. SHA-256 runs in the browser and produces this fingerprint. The manifest digest hashes the whole evidence set, so any later change is detectable — and the file itself never leaves the device.

### 1:42 — 2:05 · The deliverable

**On screen:** switch to **Legal notice**; scroll once through parties, grounds, relief, evidence. Click **Download PDF**; open the PDF and show page one and the signature block.
**Caption:** `Notice + NCH draft + PDF`

**Narration:** One click produces a court-formatted notice: parties, facts, statutory grounds, relief, limitation, forum and every evidence hash, followed by the declaration and signature block. The same facts also generate the NCH complaint draft.

### 2:05 — 2:22 · The boundary

**On screen:** scroll to the non-advocate disclaimer and the NCH/1915 links. Then press **Erase my data**; the consent modal returns.
**Caption:** `Not legal advice · Advocates Act s. 33 · one-tap erasure`

**Narration:** The disclaimer is printed inside the document and in the app: this is self-help tooling, not legal advice, and no advocate-client relationship is created. And the whole case can be erased locally in one tap.

### 2:22 — 2:52 · Close

**On screen:** back to the hero. Cut to a static end card: repo URL, live URL if deployed, and “Speak once. Walk out with a notice.”
**Caption:** `github.com/<your-handle>/nyayamitra-ai`

**Narration:** Offline-first, five languages, no API keys, and every section traceable to a closed registry with a build-time parity test. NyayaMitra AI — speak once, walk out with a notice. Code, tests, compliance notes and the pitch deck are in the repository.

---

## 3. Runtime audit

| Scene | In | Out | Duration |
| --- | --- | --- | --- |
| Cold open | 0:00 | 0:12 | 12s |
| Product + keyless banner | 0:12 | 0:28 | 16s |
| DPDP consent | 0:28 | 0:42 | 14s |
| Voice capture | 0:42 | 1:05 | 23s |
| Statutory mapping | 1:05 | 1:22 | 17s |
| Evidence sealing | 1:22 | 1:42 | 20s |
| Notice + PDF | 1:42 | 2:05 | 23s |
| Boundary + erasure | 2:05 | 2:22 | 17s |
| Close | 2:22 | 2:52 | 30s |
| **Total** | | | **2:52** |

Narration is **354 words** (measured from the blocks above), roughly 2:32 at a calm 140 wpm,
leaving ~20 seconds for breathing room, click sounds and the two on-screen pauses. If you run long,
cut the invoice sentence in the close — never the consent or disclaimer shots.

---

## 4. Editing notes

- Burn in captions; judges often watch muted. Keep them above the bottom 10% of the frame.
- No background music unless licensed. A quiet room is better than a track you must credit.
- Do not add zoom or speed ramps over the legislative section numbers — they must be readable.
- Keep the keyless banner and the non-advocate disclaimer in the final cut. They are the trust proof.
- Export H.264, 1080p, ~8 Mbps; a 3-minute file should be well under 200 MB.

## 5. YouTube upload metadata

**Title:** NyayaMitra AI — one voice note to a Consumer Protection Act legal notice (3 min)

**Description:**

```
NyayaMitra AI turns a voice note in Hindi, Malayalam, Tamil, Telugu or English into a
Consumer Protection Act, 2019 legal notice, a National Consumer Helpline draft and a
SHA-256 sealed evidence pack — with no account, no evidence upload and no API keys.

Code: https://github.com/<your-handle>/nyayamitra-ai
Pitch deck: docs/NyayaMitra-Pitch-Deck.pdf

Self-help legal information only. Not legal advice. No advocate-client relationship is
created. Only an advocate enrolled under the Advocates Act, 1961 may practise law.

All names, amounts and documents in this demo are fictional.
```

**Tags:** consumer protection act 2019, legal tech india, DPDP act, SHA-256, PWA, Next.js, voice AI, build for bharat
**Visibility:** Unlisted (or Public) — either is accepted; verify the link in incognito before submitting.
**Category:** Science & Technology · **Language:** English · **Captions:** upload the burned-in SRT or auto-caption, then correct legal terms.

## 6. Data safety

- The persona, seller, invoice number and amount are fictional.
- Blur any browser profile avatar, notification or file path that reveals a real name.
- Do not show a real phone number, email, UPI ID, OTP or bank statement.
- If you demonstrate the optional Django engine, use a local `localhost` URL only.
