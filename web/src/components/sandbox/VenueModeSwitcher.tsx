"use client";

import { useId } from "react";
import { Building2, Gauge } from "lucide-react";
import { useSandbox } from "./SandboxProvider";
import { VERTICALS, VERTICAL_ORDER } from "@/data/verticals";
import { AUTONOMY, AUTONOMY_ORDER } from "@/data/agent";
import type { AutonomyId, VerticalId } from "@/lib/types";

/**
 * The two controls the rest of the page hangs off.
 *
 * Built from real radio inputs rather than buttons with role="radio": the
 * platform then supplies arrow-key navigation, roving tab order and the
 * grouping announcement for free, and all of that is easy to get subtly wrong
 * by hand. The inputs are visually hidden, not `display: none`, so they stay
 * focusable and announceable.
 */
function Segmented<T extends string>({
  legend,
  icon,
  options,
  value,
  onChange,
}: {
  legend: string;
  icon: React.ReactNode;
  options: readonly { id: T; name: string; hint: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-nua-muted">
        {icon}
        {legend}
      </legend>
      <div className="flex flex-col gap-1.5 sm:flex-row sm:gap-2">
        {options.map((opt) => {
          const checked = opt.id === value;
          return (
            <label
              key={opt.id}
              className={[
                "group relative flex-1 cursor-pointer rounded-xl border px-3.5 py-2.5 transition-colors",
                // The input itself is visually hidden, so its focus ring would
                // land on a 1px box and be invisible. Hoisting the ring onto
                // the label is what keeps the control keyboard-navigable in
                // practice rather than only in theory.
                "has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-nua-burgundy",
                checked
                  ? "border-nua-burgundy/50 bg-nua-burgundyWash"
                  : "border-nua-border bg-nua-bgAlt hover:border-nua-borderStrong",
              ].join(" ")}
            >
              <input
                type="radio"
                name={name}
                value={opt.id}
                checked={checked}
                onChange={() => onChange(opt.id)}
                className="sr-only"
              />
              <span
                className={[
                  "block text-sm font-semibold",
                  checked ? "text-nua-ink" : "text-nua-ink2 group-hover:text-nua-ink",
                ].join(" ")}
              >
                {opt.name}
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-nua-muted">{opt.hint}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function VenueModeSwitcher() {
  const { vertical, autonomy, setVertical, setAutonomy } = useSandbox();

  const verticalOptions = VERTICAL_ORDER.map((id: VerticalId) => ({
    id,
    name: VERTICALS[id].name,
    hint: `${VERTICALS[id].orderNounPlural} · ${VERTICALS[id].units.length} open`,
  }));

  const autonomyOptions = AUTONOMY_ORDER.map((id: AutonomyId) => ({
    id,
    name: AUTONOMY[id].name,
    hint: AUTONOMY[id].short,
  }));

  return (
    <div className="grid gap-5 rounded-2xl border border-nua-border bg-nua-bgAlt p-4 sm:p-5 lg:grid-cols-2">
      <Segmented
        legend="Venue type"
        icon={<Building2 className="h-3 w-3" aria-hidden="true" />}
        options={verticalOptions}
        value={vertical}
        onChange={setVertical}
      />
      <Segmented
        legend="NUA Agent autonomy"
        icon={<Gauge className="h-3 w-3" aria-hidden="true" />}
        options={autonomyOptions}
        value={autonomy}
        onChange={setAutonomy}
      />
    </div>
  );
}
