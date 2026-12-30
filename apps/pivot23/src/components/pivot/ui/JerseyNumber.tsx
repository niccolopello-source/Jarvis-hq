/**
 * Jersey number display that should match the visual weight of the "23" logo.
 * Apply the CSS class defined in styles/number-font.css or copy the logo's computed font.
 */
export function JerseyNumber({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span
      className={`jersey-number-display ${className}`}
      style={{
        fontWeight: 700,
        letterSpacing: "-0.02em",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {n}
    </span>
  );
}
