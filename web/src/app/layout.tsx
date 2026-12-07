import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/data/brand";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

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
  // `template` lets each route set its own title without repeating the brand.
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s — ${BRAND.name}`,
  },
  description: `${BRAND.tagline}. An operating system for hospitality, retail and services venues.`,
  robots: {
    // This is a preview build running alongside the production site. Keeping it
    // out of the index stops it competing with nuapos.com.au for the same
    // terms, which is the one way a staging copy can do real damage.
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF8F3",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="bg-nua-bg font-body text-nua-ink antialiased">
        {/*
          First focusable element in the document, so a keyboard user's very
          first Tab offers the way past the header rather than through it.
          It lives here rather than per page so neither route can forget it.
        */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-nua-burgundy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
