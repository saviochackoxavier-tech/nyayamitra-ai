# Security Architecture & Zero-Retention Policy

**System:** NyayaMitra AI (Next.js PWA + Django statutory engine)
**Review date:** 29 November 2026 · **Owner:** the deployment operator

---

## 1. Design principle: the safest evidence is evidence you never upload

NyayaMitra handles some of the most sensitive material a person owns: a fraud narrative,
identity details, invoices, screenshots, call recordings. The architecture therefore
inverts the usual SaaS model:

- **Client-side inference and drafting.** Statutory mapping, notice building and PDF
  generation all run in the browser.
- **No evidence upload path.** There is no endpoint that accepts a file. `EvidenceUploader`
  reads bytes with `File.arrayBuffer()`, computes SHA-256 with Web Crypto, and keeps only
  the digest plus metadata.
- **No database.** The Django engine is stateless: `DATABASES = {}`, no models, no
  migrations, no admin, no sessions, no auth.
- **No trackers.** No analytics, advertising, error-reporting, session-replay or CDN
  requests. Fonts are system fonts, so even page load leaks nothing to a third party.

The only network request the app can make to its own backend is an optional, user-initiated
statutory cross-check.

---

## 2. Zero-retention audio policy

| Control | Implementation |
| --- | --- |
| No recording | The app never instantiates `MediaRecorder`, never calls `getUserMedia`, never creates an audio `Blob` or object URL |
| No audio upload | No endpoint accepts audio; CSP `media-src 'self' blob:` is not used for capture |
| No persistence | No IndexedDB, no Cache Storage entry, no File System Access for audio |
| No logging | Speech text is never sent to a logging sink; the engine logs only category, language and character count |
| Hard stop | Recogniser is `abort()`ed on unmount and when the orb is stopped; interim transcripts are cleared |
| Consent gate | The orb refuses to start until the `transcription` purpose is granted |

### Disclosure: the browser's speech engine is not necessarily on-device

`window.SpeechRecognition` is implemented by the browser, not by NyayaMitra. Chromium-based
browsers may send audio to the vendor's speech service. **NyayaMitra never receives that
audio and cannot retain it.** This is disclosed verbatim in the consent modal. Users who do
not want vendor processing can type instead, use an on-device speech browser, or a
deployment can register its own engine:

```ts
import { registerVoiceEngine } from "@/lib/voice";
registerVoiceEngine({ id: "self-hosted", label: "…", onDevice: true, create: … });
```

No vendor API is assumed or fabricated. A deployment adding one must have a DPDP-compliant
processing agreement and update `legal/DPDP_CONSENT.md`.

---

## 3. Data flow

```
 microphone ──(browser speech engine)──► editable text        [no audio stored by app]
                                            │
        typed text ─────────────────────────┤
                                            ▼
                         src/lib/statutes.ts (closed registry)
                                            │
                    ┌───────────────────────┴────────────────────────┐
                    ▼                                                ▼
      generateNotice() → on-screen draft            optional POST /api/v1/analyze/
      exportPdf.ts → local PDF download              (text only, no-store, discarded)
                    │
                    ▼
        localStorage (only with consent): draft text + evidence metadata
                    │
                    ▼
        Erase my data → all nyayamitra.* keys + Cache Storage cleared
```

Files: `hashFile()` → SHA-256 → `EvidenceItem` metadata. Bytes are dropped at the end of
the async call; only a `File` handle in a `Map` (cleared on unmount/reset) can re-read them
for an integrity check, and it never leaves the tab.

---

## 4. Evidence integrity: what SHA-256 does and does not prove

**Proves:** the file presented later is byte-identical to the file hashed at collection
time, provided the recorded digest itself was not altered afterwards.

**Does not prove:**

- **authorship** or that the file was created by a particular person;
- **time** to a third party — there is no RFC 3161 trusted timestamp or blockchain anchor;
- that the file is authentic in content (a screenshot can be staged before hashing);
- that the digest stored in `localStorage` is tamper-proof against a user with device
  access.

For court use, print the manifest digest into the notice (the app does this) and keep the
original file; an advocate can arrange a notarised or hash-anchored timestamp if needed.
Do not describe the hash as a "digital signature".

---

## 5. HTTP security headers

### Next.js (`next.config.mjs`), applied to every route

| Header | Value |
| --- | --- |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' <engine origin>; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `microphone=(self), camera=(), geolocation=(), payment=(), usb=()` |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `X-DNS-Prefetch-Control` | `off` |
| `Powered-By` | removed |

`script-src` includes `'unsafe-inline'` because Next.js hydrates through inline bootstrap
scripts. Removing it requires a nonce-based policy; that is a **known residual risk** and a
tracked hardening item, not a claim of a perfect CSP. `'unsafe-eval'` is added **only** in
development.

### Django engine (`backend/engine/middleware.py`)

`Content-Security-Policy: default-src 'none'; frame-ancestors 'none'; base-uri 'none';
form-action 'none'`, `nosniff`, `DENY`, `Referrer-Policy: no-referrer`,
`Permissions-Policy` denying microphone/camera/geolocation, `Cross-Origin-Resource-Policy:
same-site`, `Cache-Control: no-store`, and HSTS outside debug.

---

## 6. Input handling

- **Sanitisation.** `sanitizeText` strips C0/C1 control characters, normalises Unicode NFC,
  collapses whitespace and clamps to 8,000 characters. It never strips Indic letters and
  never interprets markup; React escapes all rendering.
- **Server validation.** Content-Type must be `application/json`, body ≤ 32 KiB, `text` must
  be a string of 20–8,000 characters, `language` must be one of five codes, `category` must
  be a known id. Errors return typed codes, never stack traces.
- **No template injection.** No `eval`, no `innerHTML` with user content, no shell calls.
  The PDF writer escapes `(`, `)` and `\` in every literal string.
- **No SSRF.** The engine makes no outbound requests. The client can only reach the origin
  baked at build time.
- **No SQL.** No database exists.

---

## 7. Availability and abuse controls

- Per-IP fixed-window limit of 30 requests/minute on `analyze` (HTTP 429).
- Request body cap of 32 KiB and Django's `DATA_UPLOAD_MAX_MEMORY_SIZE`.
- Uploader caps: 20 files, 25 MB each, allow-listed MIME types, duplicate-digest rejection.
- Gunicorn timeout 30 s, 2 workers, non-root user.

**Limitation:** the throttle uses `LocMemCache`, which is per-process. With multiple
workers or replicas, the effective limit multiplies. A production deployment behind a load
balancer should set a shared cache backend (Redis) and enforce rate limiting at the edge.
The client key is `REMOTE_ADDR`; `X-Forwarded-For` is deliberately not trusted.

---

## 8. Container and deployment hardening

| Control | Web | Engine |
| --- | --- | --- |
| Non-root user | `nextjs` uid 1001 | `app` uid 1001 |
| Read-only rootfs | yes (`tmpfs` for `/tmp`, `.next/cache`) | yes (`tmpfs` `/tmp`) |
| Capabilities | `cap_drop: ALL` | `cap_drop: ALL` |
| Privilege escalation | `no-new-privileges` | `no-new-privileges` |
| Secrets at build | none (public vars only) | none |
| Healthcheck | `wget` on `/` | `urllib` on `/api/v1/health/` |
| Database | none | none |

- **Secrets.** No secret is baked into the image. `DJANGO_SECRET_KEY` is read from the
  environment; if absent, an **ephemeral random key** is generated at boot with a warning so
  that `docker compose up` works with no configuration. Set a real key for any deployment
  that must survive restarts with stable signing.
- **TLS.** Microphone access and Web Crypto require a secure context. Terminate TLS at a
  reverse proxy; `upgrade-insecure-requests` and HSTS are already set. Do not enable
  `DJANGO_SECURE_SSL_REDIRECT` unless the proxy forwards `X-Forwarded-Proto`.
- **CORS.** Explicit origin allow-list, no credentials, POST/GET/OPTIONS only.
- **Logging.** No request bodies, transcripts, digests or IPs in logs. Access logs contain
  the client IP by default — configure the proxy if that is unacceptable in your DPIA.

---

## 9. Dependency and supply chain

- Five runtime dependencies on the web side (`next`, `react`, `react-dom`, `framer-motion`)
  plus Tailwind/PostCSS at build time; three on the engine (`Django`, `corsheaders`,
  `gunicorn`).
- Lockfile (`bun.lock`) committed; Docker uses `bun install --frozen-lockfile`.
- No third-party script tags, no remote fonts, no CDN.
- Recommended additions before launch: `bun audit` in CI, Dependabot/Renovate, image
  digest pinning, SBOM generation, and signed images.

---

## 10. Residual risks (known, accepted, tracked)

1. **Inline scripts in CSP** — needed by Next.js hydration; migrate to nonce-based CSP.
2. **Device compromise** — local draft and digests are readable by anyone with the unlocked
   device or a malicious extension. The app is not an evidence vault against the device
   owner.
3. **Hash-only integrity** — no trusted timestamp or signature (see §4).
4. **Browser speech vendor processing** — disclosed, not controlled by this app (§2).
5. **Per-process rate limiting** — see §7.
6. **Statutory drift** — the registry is dated; a human must review it against India Code.
7. **PDF fallback** — Indic-script notices use the browser's print-to-PDF so no character
   is lost; output depends on the browser and installed fonts.
8. **No server-side audit trail** — a deliberate privacy trade-off; it also means the
   operator cannot reconstruct an abuse incident beyond coarse logs.

---

## 11. Incident response

1. Contain: rotate `DJANGO_SECRET_KEY`, unpublish/stop the deployment, revoke host access.
2. Assess: what data class was exposed? In this architecture, case data normally exists only
   on user devices; a server compromise should expose no complaints.
3. Notify: Data Protection Board of India and affected Data Principals under DPDP s. 8(6)
   without undue delay; follow CERT-In directions (6-hour reporting for specified incidents).
4. Remediate and record: root cause, blast radius, code fix, regression test.
5. Publish a plain-language note in the app if user action is required.

---

## 12. How to verify these controls

```bash
bun install
bun run typecheck
bun run build
bun run test:statutes        # TS/Python statute registry parity
bun run start &              # CSP + headers on http://127.0.0.1:3000
curl -sI http://127.0.0.1:3000/ | grep -Ei 'content-security|strict-transport|x-frame|permissions-policy'
bun run test:e2e             # responsive, hashing, consent, erasure, no third-party requests
cd backend && python manage.py test engine -v 2
docker compose up --build    # boots with no secrets; both healthchecks green
```

The Playwright suite asserts, among other things, that **no request leaves
`127.0.0.1`/`localhost`** during a full session, and that `.pdf` downloads begin with
`%PDF-`.
