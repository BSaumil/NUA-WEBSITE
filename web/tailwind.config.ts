import type { Config } from "tailwindcss";

/**
 * The production palette, copied verbatim from frontend/tailwind.config.js.
 *
 * Nothing here is invented. Every value is already live on nuapos.com.au, and
 * the three that look like duplicates exist because the production site has
 * already measured them and found the obvious choice wanting:
 *
 *   - `mutedSoft` (#8D847D) is 3.45:1 on ivory. It is DECORATIVE ONLY and must
 *     never carry running text; `muted` is the same hue darkened to clear AA.
 *   - `borderControl` (#9A928B) exists because a border that is the only thing
 *     marking a control is a UI component needing 3:1, which `borderStrong`
 *     (1.51:1) does not meet.
 *   - `darkAccent` (#E26383) is the approved #A94A62 lightened, because the
 *     original is 2.81:1 on the dark ground.
 *
 * The icon tints — orange, purple, pink, coral — are the brand mark's own
 * colours. Production's rule is that they are "ICON tints only, used at low
 * opacity behind line icons… no longer surface or accent colours anywhere in
 * the shell". Burgundy is the accent. That rule is honoured here.
 */
const palette = {
  // Grounds
  bg: "#FAF8F3",
  bgAlt: "#F8F4ED",
  surface: "#FFFDF9",
  white: "#FFFFFF",

  // Brand
  burgundy: "#750D28",
  burgundyDark: "#5F1A23",
  burgundyBright: "#8A1433",
  burgundyWash: "#F5ECEA",

  // Type
  ink: "#29241E",
  ink2: "#655D53",
  muted: "#756D67",
  mutedSoft: "#8D847D",

  // Lines
  border: "#E8DED4",
  borderStrong: "#D9CFC5",
  borderControl: "#9A928B",

  // Dark sections, used sparingly
  dark: "#29241E",
  darkText: "#FAF8F3",
  darkBody: "#D9D1C8",
  darkAccent: "#E26383",

  // The only two semantic colours the live site uses. Not from the Tailwind
  // config — they are hardcoded in production's ContactForm and validation
  // copy, which is where these exact values come from. Reproduced rather than
  // invented so this app cannot drift from the site it previews.
  error: "#B01B1B",
  success: "#046C4E",

  // Icon tints from the brand mark. Low-opacity, behind line icons only.
  orange: "#f58c14",
  purple: "#8b5cf6",
  pink: "#ec4899",
  coral: "#f97362",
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
      },
      animation: {
        "fade-up": "fade-up 220ms ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
export { palette };
