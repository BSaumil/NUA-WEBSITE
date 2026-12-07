import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/data/brand";

/*
  The same three families the production site uses, so this app reads as the
  same brand. next/font self-hosts them at build time: no runtime request to a
  font CDN, and no layout shift from a late swap.
*/
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const body = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${BRAND.name} — Live Venue Sandbox`,
  description:
    `Switch vertical and NUA Agent autonomy, then run the register, the Voice POS commands and the agent queue yourself. ${BRAND.tagline}.`,
  robots: {
    // This is a preview build running alongside the production site. Keeping it
    // out of the index stops it competing with nuapos.com.au for the same
    // terms, which is the one way a staging copy can do real damage.
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0a0d",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="bg-nua-ink font-body text-nua-text antialiased">{children}</body>
    </html>
  );
}
