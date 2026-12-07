import type { AutonomyId } from "@/lib/types";

export interface AutonomyMode {
  id: AutonomyId;
  name: string;
  short: string;
  description: string;
  /**
   * Share of routine decisions the agent commits without a human, 0–1.
   *
   * This is the single number the whole switcher turns on: it drives the
   * derived metrics, and `commitsWithoutHuman` below decides what the queue
   * does when a card arrives. Illustrative, not measured — see the sandbox
   * disclosure in the UI.
   */
  agentShare: number;
  /** Whether an incoming agent action lands already applied. */
  commitsWithoutHuman: boolean;
  /** Seconds a committed action stays reversible. Autonomous only. */
  undoWindowSeconds: number | null;
}

/** Ascending latitude. The switcher renders in this order. */
export const AUTONOMY_ORDER: readonly AutonomyId[] = ["suggest", "approval", "autonomous"];

export const AUTONOMY: Record<AutonomyId, AutonomyMode> = {
  suggest: {
    id: "suggest",
    name: "Suggest",
    short: "Agent proposes, you decide",
    description:
      "Nothing changes without you. The agent surfaces what it would do and why, and waits. Useful for the first few weeks, while you are still deciding whether its judgement matches yours.",
    agentShare: 0,
    commitsWithoutHuman: false,
    undoWindowSeconds: null,
  },
  approval: {
    id: "approval",
    name: "Approval Required",
    short: "Agent prepares, you approve",
    description:
      "The agent does the work up front — the reorder is drafted, the segment is built, the roster gap is filled — and holds it for one tap. Most operators settle here.",
    agentShare: 0.45,
    commitsWithoutHuman: false,
    undoWindowSeconds: null,
  },
  autonomous: {
    id: "autonomous",
    name: "Autonomous",
    short: "Agent acts, you can undo",
    description:
      "High-confidence, low-risk calls are committed as they happen, each one logged with its reasoning and reversible for a short window. Anything outside its guardrails still comes to you.",
    agentShare: 0.82,
    commitsWithoutHuman: true,
    undoWindowSeconds: 30,
  },
};
