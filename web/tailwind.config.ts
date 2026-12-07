import type { Config } from "tailwindcss";

/**
 * Single source of truth for the palette.
 *
 * Every value here has been measured against the ground it is used on —
 * `npm run check:contrast` re-reads this file and asserts the pairs, so a
 * future edit that drops a colour below WCAG 2.1 AA fails rather than ships.
 * Two values exist only because that check caught them: `faint` was #7C7489
 * (3.90:1 on `raised`, below the 4.5 floor) and `pinkSolid` was #DB2777
 * (4.19:1 under ivory text).
 *
 * The hues are NUA's brand marks — orange, purple, pink, ink — lightened for a
 * dark ground. The brand mark's own fills are never recoloured; see
 * components/BrandMark.tsx.
 */
const palette = {
  // Grounds, darkest to lightest.
  ink: "#0B0A0D",
  surface: "#141218",
  raised: "#1C1920",

  // Hairlines. Decorative separators, never the sole carrier of meaning.
  border: "#2B2733",
  borderStrong: "#3C3746",

  // Text.
  text: "#F7F4EF",
  muted: "#A9A2B0",
  faint: "#938BA1",

  // Accents, for text and iconography on the grounds above.
  orange: "#F59E2C",
  purple: "#A78BFA",
  pink: "#F472B6",
  success: "#34D399",
  warn: "#FBBF24",
  danger: "#FB7185",

  // Solid button grounds, paired with ivory text.
  purpleSolid: "#7C3AED",
  pinkSolid: "#BE185D",
  dangerSolid: "#BE123C",

  // Dark inks for text sitting on a bright accent.
  onOrange: "#1A1206",
  onSuccess: "#04160F",
} as const;

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { nua: palette },
      fontFamily: {
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(167,139,250,0.45)" },
          "70%": { boxShadow: "0 0 0 8px rgba(167,139,250,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(167,139,250,0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 220ms ease-out both",
        "pulse-ring": "pulse-ring 1.6s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
export { palette };
