import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PwaRegistrar } from "@/components/PwaRegistrar";

export const metadata: Metadata = {
  title: {
    default: "NyayaMitra AI — voice-first consumer redressal",
    template: "%s · NyayaMitra AI",
  },
  description:
    "Turn a voice note in Hindi, Malayalam, Tamil, Telugu or English into a Consumer Protection Act, 2019 legal notice, an NCH complaint draft and a SHA-256 sealed evidence package. Self-help tooling, not legal advice.",
  applicationName: "NyayaMitra AI",
  manifest: "/manifest.webmanifest",
  keywords: [
    "consumer protection India",
    "Consumer Protection Act 2019",
    "legal notice",
    "National Consumer Helpline",
    "DPDP Act 2023",
    "cyber fraud complaint",
  ],
  authors: [{ name: "NyayaMitra AI" }],
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192" }],
    shortcut: "/icons/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    title: "NyayaMitra",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a
          href="#workspace"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-saffron focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-obsidian"
        >
          Skip to the grievance workspace
        </a>
        {children}
        <PwaRegistrar />
      </body>
    </html>
  );
}
