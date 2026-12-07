import { ArrowDown, FlaskConical } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { SandboxExperience } from "@/components/sandbox/SandboxExperience";
import { PricingCalculator } from "@/components/pricing/PricingCalculator";
import { BRAND } from "@/data/brand";

export default function Home() {
  return (
    <>
      {/*
        First focusable element in the document, so a keyboard user's very
        first Tab offers the way past the header rather than through it.
      */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-nua-burgundy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-nua-border bg-nua-bg/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandMark size={26} />
            <span className="font-display text-base font-bold uppercase tracking-tight text-nua-ink">
              {BRAND.name}
            </span>
            <span className="hidden rounded-full border border-nua-border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-nua-muted sm:inline-block">
              Live sandbox
            </span>
          </div>
          <nav aria-label="Sections" className="flex items-center gap-1">
            {[
              ["Context", "#context"],
              ["Register", "#register"],
              ["Queue", "#queue"],
              ["Pricing", "#pricing"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="rounded-md px-2 py-1.5 text-[13px] text-nua-ink2 transition-colors hover:text-nua-ink"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        {/* Hero */}
        <div className="relative overflow-hidden border-b border-nua-border bg-nua-bgAlt">
          <div className="nua-hero-wash absolute inset-0" aria-hidden="true" />
          <div className="nua-rule-grid absolute inset-0" aria-hidden="true" />
          <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-nua-burgundy">
              {BRAND.tagline}
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-nua-ink sm:text-5xl lg:text-6xl">
              Stop reading about the POS.
              <span className="block text-nua-burgundy">Go and use it.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-nua-ink2 sm:text-base">
              This page is a working sandbox, not a screenshot tour. Pick a venue type and decide
              how much latitude {BRAND.name} Agent gets, then run the register by voice, clear the
              kitchen queue, and price it for however many venues you actually have.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#register"
                className="inline-flex items-center gap-2 rounded-full bg-nua-burgundy px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Open the register
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#pricing"
                className="inline-flex items-center gap-2 rounded-full border border-nua-borderStrong px-5 py-2.5 text-sm font-semibold text-nua-ink transition-colors hover:border-nua-burgundy/50"
              >
                Price it for my group
              </a>
            </div>

            <p className="mt-6 flex items-start gap-2 text-[12px] leading-relaxed text-nua-muted">
              <FlaskConical className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
              <span>
                Everything here runs on a simulated venue in your browser. No account, no real
                orders, and nothing you type leaves the page.
              </span>
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SandboxExperience />

          <section id="pricing" className="scroll-mt-20 border-t border-nua-border py-10 sm:py-14">
            <div className="mb-5 max-w-2xl">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-nua-burgundy">
                04 / Pricing
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-nua-ink sm:text-3xl">
                Price it for the group you actually run.
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-nua-ink2">
                Move the venue count and the right plan highlights itself. Where a plan cannot cover
                that many locations it says so, rather than quietly showing a cheaper number you
                could not buy.
              </p>
            </div>
            <PricingCalculator />
          </section>
        </div>
      </main>

      {/* The one dark band on the page. Production uses this sparingly; so does this. */}
      <footer className="bg-nua-dark">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-9 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandMark size={22} />
            <span className="font-mono text-[11px] text-nua-darkBody">
              {BRAND.legalName} · {BRAND.supportEmail}
            </span>
          </div>
          <p className="font-mono text-[11px] text-nua-darkBody">
            Preview build · prices AUD excluding GST
          </p>
        </div>
      </footer>
    </>
  );
}
