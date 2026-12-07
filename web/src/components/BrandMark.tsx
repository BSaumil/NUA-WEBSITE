/**
 * The NUA mark, with the artwork's own fills.
 *
 * These four hex values are the brand artwork and are never recoloured — an
 * earlier sweep on the production site darkened them to match a palette and
 * had to be reverted. The ink square (#1c1917) is nearly invisible against this
 * app's dark ground, so the mark sits on a light plate instead of being
 * lightened: the plate is this app's problem to solve, not the logo's.
 */
const FILLS = {
  orange: "#f58c14",
  purple: "#8b5cf6",
  pink: "#ec4899",
  ink: "#1c1917",
} as const;

export function BrandMark({ size = 32, plated = true }: { size?: number; plated?: boolean }) {
  const mark = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="NUA"
      focusable="false"
    >
      <rect x="6" y="6" width="40" height="40" rx="10" fill={FILLS.orange} />
      <rect x="54" y="6" width="40" height="40" rx="10" fill={FILLS.purple} />
      <rect x="6" y="54" width="40" height="40" rx="10" fill={FILLS.pink} />
      <rect x="54" y="54" width="40" height="40" rx="10" fill={FILLS.ink} />
      <polyline
        points="60,27 65,27 68,17 72,39 75,27 88,27"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (!plated) return mark;

  return (
    <span
      className="inline-flex items-center justify-center rounded-xl bg-nua-text/90 p-1"
      style={{ width: size + 8, height: size + 8 }}
    >
      {mark}
    </span>
  );
}
