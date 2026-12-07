"use client";

import { SandboxProvider, useSandbox } from "./SandboxProvider";
import { VenueModeSwitcher } from "./VenueModeSwitcher";
import { LiveSnapshot } from "./LiveSnapshot";
import { PosSandbox } from "./PosSandbox";
import { KdsQueue } from "./KdsQueue";
import { MODULES } from "@/data/brand";
import { VERTICALS } from "@/data/verticals";

/**
 * Everything that shares the vertical/autonomy state.
 *
 * The register and the queue are keyed on vertical so switching it remounts
 * them. A table, a basket and an appointment are not the same object, and
 * carrying half-finished orders across that boundary would leave the panel
 * describing tables that no longer exist — a remount is cleaner than an effect
 * that tries to tidy up after the fact.
 */
export function SandboxExperience() {
  return (
    <SandboxProvider>
      <Inner />
    </SandboxProvider>
  );
}

function Section({
  index,
  title,
  blurb,
  children,
  id,
}: {
  index: string;
  title: string;
  blurb: string;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-nua-border py-10 sm:py-14">
      <div className="mb-5 max-w-2xl">
        {/*
          The numbering is a real sequence — switch context, then work the
          register, then clear the queue, then price it — not decoration.
        */}
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-nua-purple">
          {index}
        </div>
        <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-nua-text sm:text-3xl">
          {title}
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-nua-muted">{blurb}</p>
      </div>
      {children}
    </section>
  );
}

function Inner() {
  const { vertical } = useSandbox();
  const v = VERTICALS[vertical];

  return (
    <>
      <Section
        id="context"
        index="01 / Context"
        title="Set the venue, set how much rope the agent gets."
        blurb="Everything below reacts to these two switches — the metrics, the register, the queue and the worked example. Nothing else on the page is hardcoded to one kind of business."
      >
        <div className="space-y-4">
          <VenueModeSwitcher />
          <LiveSnapshot />
        </div>
      </Section>

      <Section
        id="register"
        index="02 / Checkout & Voice POS"
        title={`Run a real ${v.orderNoun.toLowerCase()}, by tap or by voice.`}
        blurb={`Ring items up, then try a spoken command — "Apply 10% discount to ${v.orderNoun} ${v.units[0]?.label ?? "1"}" or "Split bill evenly". Subtotal, GST and total move with you, and every change is logged.`}
      >
        <PosSandbox key={vertical} />
      </Section>

      <Section
        id="queue"
        index="03 / Kitchen Display & NUA Agent"
        title="Clear the queue the way your pass would."
        blurb="Kitchen tickets count down live. Agent alerts carry what they saw, what approving does and what it is worth. Approve, inspect or dismiss — and watch the autonomy switch change who acted first."
      >
        <KdsQueue key={vertical} />
      </Section>

      <section className="border-t border-nua-border py-10 sm:py-14">
        <div className="mb-5 max-w-2xl">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-nua-purple">
            The modules
          </div>
          <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-nua-text sm:text-3xl">
            Nine modules, one dataset.
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-nua-muted">
            Every module ships in every plan. The ones lit up are the ones {v.name.toLowerCase()}{" "}
            operators lean on hardest.
          </p>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => {
            const lit = m.highlightIn.includes(vertical);
            return (
              <div
                key={m.id}
                className={[
                  "rounded-xl border p-3.5 transition-colors",
                  lit
                    ? "border-nua-purple/40 bg-nua-purple/[0.06]"
                    : "border-nua-border bg-nua-surface/40",
                ].join(" ")}
              >
                <h3
                  className={[
                    "font-display text-[15px] font-bold",
                    lit ? "text-nua-text" : "text-nua-muted",
                  ].join(" ")}
                >
                  {m.name}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-nua-faint">{m.blurb}</p>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
