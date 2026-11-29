/**
 * NyayaMitra AI - Next.js configuration.
 *
 * Security posture (see docs/SECURITY.md):
 *  - standalone output for a minimal, non-root Docker runtime image
 *  - poweredByHeader disabled (no framework fingerprinting)
 *  - strict transport + content security headers on every route
 *  - microphone is allowed for self only (voice-first intake)
 */

const isDev = process.env.NODE_ENV !== "production";

/** Origin of the Django statutory engine; defaults to same-origin so the app
 *  still works fully offline with the bundled deterministic rule table. */
const apiOrigin = (() => {
  const raw = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!raw) return "";
  try {
    return new URL(raw).origin;
  } catch {
    return "";
  }
})();

// No font/CDN origins: the app ships system fonts and makes no third-party
// requests (see docs/SECURITY.md). Only the statutory engine may be cross-origin.
const connectSrc = ["'self'", apiOrigin].filter(Boolean).join(" ");

const csp = [
  "default-src 'self'",
  // Next.js injects inline bootstrap scripts; documented trade-off in docs/SECURITY.md.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  `connect-src ${connectSrc}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "microphone=(self), camera=(), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        // The service worker must never be cached stale, or clients pin an old shell.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
