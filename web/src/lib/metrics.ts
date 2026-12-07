import { AUTONOMY } from "@/data/agent";
import { VERTICALS } from "@/data/verticals";
import type { AutonomyId, Metric, VerticalId } from "@/lib/types";

/**
 * The four figures in the live strip.
 *
 * Two come straight from the vertical's baseline and do not move with
 * autonomy; two are derived from the mode's `agentShare`, which is the whole
 * point of the switcher — raising the agent's latitude moves work out of the
 * "waiting on you" column and into "handled for you", and the two always sum
 * to the same total so the arithmetic is visibly honest.
 *
 * These are illustrative figures for a sandbox, not measurements from a real
 * venue, and the UI says so next to them.
 */
export function deriveMetrics(verticalId: VerticalId, autonomyId: AutonomyId): Metric[] {
  const vertical = VERTICALS[verticalId];
  const mode = AUTONOMY[autonomyId];
  const total = vertical.baseline.dailyDecisions;
  const handled = Math.round(total * mode.agentShare);
  const waiting = total - handled;

  return [
    ...vertical.baseline.staticMetrics.map((m) => ({ ...m })),
    {
      id: "handled",
      label: "Handled for you",
      value: String(handled),
      note: handled === 0 ? "nothing commits without you" : `of ${total} routine decisions`,
    },
    {
      id: "waiting",
      label: "Waiting on you",
      value: String(waiting),
      note: waiting === total ? "every call is yours" : `${mode.name} mode`,
    },
  ];
}
