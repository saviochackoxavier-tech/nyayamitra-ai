import type { Config } from "tailwindcss";

/**
 * Design language: "Obsidian courtroom".
 * Deep indigo void, saffron-gold statutory accents, ash-white type.
 * Body copy and interactive labels meet WCAG AAA (>= 7:1) on the obsidian
 * surfaces; placeholder text is deliberately lighter. tests/e2e.spec.ts asserts
 * the body-copy ratio at 375 px and 1440 px.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Brand tokens specified for the Scaler Build for Bharat brief:
        // deep indigo #0F172A + saffron gold #F59E0B on an obsidian void.
        obsidian: {
          DEFAULT: "#05070f",
          900: "#0b1120",
          800: "#0f172a",
          700: "#1e2a45",
          600: "#2b3a5c",
        },
        saffron: {
          DEFAULT: "#f59e0b",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
        },
        gold: {
          DEFAULT: "#e8c36b",
          soft: "#f3dfae",
          deep: "#b8912f",
        },
        ash: {
          DEFAULT: "#f4f2ec",
          dim: "#c9c6bd",
          faint: "#8f8c86",
        },
        verdict: {
          allow: "#7ef0c0",
          deny: "#ff8f8f",
        },
      },
      fontFamily: {
        display: ["'Fraunces'", "'Noto Serif'", "Georgia", "serif"],
        sans: ["'Inter'", "'Noto Sans'", "system-ui", "-apple-system", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glass: "0 1px 0 0 rgba(255,255,255,0.08) inset, 0 24px 60px -30px rgba(0,0,0,0.9)",
        orb: "0 0 60px -10px rgba(255,179,71,0.55)",
      },
      backgroundImage: {
        "grid-veil":
          "linear-gradient(to right, rgba(232,195,107,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(232,195,107,0.07) 1px, transparent 1px)",
        "orb-core":
          "radial-gradient(circle at 35% 30%, #ffe1a8 0%, #ffb347 28%, #d9861a 55%, #6d3d0f 78%, #1a1128 100%)",
      },
      keyframes: {
        breathe: {
          "0%, 100%": { transform: "scale(1)", opacity: "0.85" },
          "50%": { transform: "scale(1.045)", opacity: "1" },
        },
        drift: {
          "0%": { transform: "translate3d(0,0,0) rotate(0deg)" },
          "50%": { transform: "translate3d(0,-10px,0) rotate(180deg)" },
          "100%": { transform: "translate3d(0,0,0) rotate(360deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        breathe: "breathe 4.5s ease-in-out infinite",
        drift: "drift 24s linear infinite",
        shimmer: "shimmer 6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
