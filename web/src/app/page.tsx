import Link from "next/link";
import { ArrowRight, Boxes, Gauge, Mic } from "lucide-react";
import { PricingCalculator } from "@/components/pricing/PricingCalculator";
import { BRAND, MODULES } from "@/data/brand";
import { VERTICALS, VERTICAL_ORDER } from "@/data/verticals";

/**
 * Home: the pitch and the pricing.
 *
 * The interactive sandboxes live on /features. Keeping them off this route
 * means the one decision a visitor makes here — which plan fits — is not
 * buried under three panels of someone else's venue, and the page stays
 * almost entirely static.
 */
const TEASERS = [
  {
    icon: Gauge,
    title: "Switch the venue, switch the agent",
    body: "Hospitality, retail or services, and three levels of autonomy. Every panel answers to both.",
  },
  {
    icon: Mic,
    title: "Run the register by voice",
    body: '"Apply 10% discount to Table 7." Subtotal, GST and total move with you, and the audit trail records who did what.',
  },
  {
    icon: Boxes,
    title: "Clear the agent queue",
    body: "Live prep timers, low-stock reorders and lapsed-VIP segments, each with what the agent saw and what approving does.",
  },
] as const;

export default function Home() {
  return (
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
            One operating system for the floor, the kitchen, the stockroom and the roster — across
            hospitality, retail and services. The features page is a working sandbox, not a
            screenshot tour: set the venue, set the agent&apos;s latitude, and run it yourself.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/features"
              className="inline-flex items-center gap-2 rounded-full bg-nua-burgundy px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Try the live sandbox
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#pricing"
              className="inline-flex items-center gap-2 rounded-full border border-nua-borderStrong px-5 py-2.5 text-sm font-semibold text-nua-ink transition-colors hover:border-nua-burgundy/50"
            >
              Price it for my group
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* What is on the features page, so the link above is a promise, not a guess. */}
        <section className="py-10 sm:py-14">
          <div className="mb-5 max-w-2xl">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-nua-burgundy">
              What you can try
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-nua-ink sm:text-3xl">
              Three working surfaces, not three screenshots.
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {TEASERS.map((t) => (
              <div key={t.title} className="rounded-2xl border border-nua-border bg-nua-surface p-4">
                <span className="nua-tint-purple inline-flex h-7 w-7 items-center justify-center rounded-lg">
                  <t.icon className="h-3.5 w-3.5 text-nua-ink" aria-hidden="true" />
                </span>
                <h3 className="mt-2.5 font-display text-[15px] font-bold text-nua-ink">{t.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-nua-ink2">{t.body}</p>
              </div>
            ))}
          </div>

          <Link
            href="/features"
            className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-nua-burgundy hover:underline"
          >
            Open the sandbox
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </section>

        {/* The static claim that the sandbox then demonstrates. */}
        <section className="border-t border-nua-border py-10 sm:py-14">
          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-nua-burgundy">
                Built for
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-nua-ink sm:text-3xl">
                Three trades, one dataset.
              </h2>
              <ul className="mt-4 space-y-3">
                {VERTICAL_ORDER.map((id) => {
                  const v = VERTICALS[id];
                  return (
                    <li key={id} className="rounded-xl border border-nua-border bg-nua-surface p-3.5">
                      <h3 className="font-display text-[15px] font-bold text-nua-ink">{v.name}</h3>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-nua-ink2">{v.blurb}</p>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-nua-burgundy">
                The modules
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-nua-ink sm:text-3xl">
                Nine of them, in every plan.
              </h2>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {MODULES.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-nua-border bg-nua-surface p-3.5"
                  >
                    <h3 className="font-display text-[14px] font-bold text-nua-ink">{m.name}</h3>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-nua-muted">{m.blurb}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-20 border-t border-nua-border py-10 sm:py-14">
          <div className="mb-5 max-w-2xl">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-nua-burgundy">
              Pricing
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
  );
}
