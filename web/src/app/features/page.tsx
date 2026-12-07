import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FlaskConical } from "lucide-react";
import { SandboxExperience } from "@/components/sandbox/SandboxExperience";
import { BRAND } from "@/data/brand";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Not a feature list. Switch venue type and NUA Agent autonomy, run the register by voice, and clear the agent queue yourself.",
};

export default function FeaturesPage() {
  return (
    <main id="main" tabIndex={-1}>
      <div className="relative overflow-hidden border-b border-nua-border bg-nua-bgAlt">
        <div className="nua-hero-wash absolute inset-0" aria-hidden="true" />
        <div className="nua-rule-grid absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-nua-burgundy">
            How it works
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-nua-ink sm:text-5xl">
            Every module, running.
            <span className="block text-nua-burgundy">Not described.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-nua-ink2 sm:text-base">
            {BRAND.name} is not a black box, and a feature list is a poor way to prove it. Set the
            venue type and decide how much latitude the agent gets, then work the register, the
            kitchen queue and the approvals the way your floor would.
          </p>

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

        {/* Pricing lives on the home page, so this hands off rather than duplicating it. */}
        <section className="border-t border-nua-border py-10 sm:py-14">
          <div className="rounded-2xl border border-nua-border bg-nua-surface p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div className="max-w-xl">
                <h2 className="font-display text-xl font-bold tracking-tight text-nua-ink sm:text-2xl">
                  Seen enough to price it?
                </h2>
                <p className="mt-1.5 text-[14px] leading-relaxed text-nua-ink2">
                  {BRAND.name} Agent, Voice POS and the Loyalty Engine are in every plan, with a{" "}
                  {BRAND.trialDays}-day free trial. Set your venue count and the right plan
                  highlights itself.
                </p>
              </div>
              <Link
                href="/#pricing"
                className="inline-flex flex-shrink-0 items-center gap-2 rounded-full bg-nua-burgundy px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                See pricing
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
