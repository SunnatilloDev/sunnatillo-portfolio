// Instrument chrome that fills the background: a faint drafting grid over the
// whole viewport (below content windows) + vertical telemetry rails on the edges.
export function Chrome() {
  return (
    <>
      {/* drafting grid: minor + major, very faint, sits over the 3D but under windows */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "linear-gradient(var(--grid) 1px, transparent 1px)," +
            "linear-gradient(90deg, var(--grid) 1px, transparent 1px)," +
            "linear-gradient(var(--grid-major) 1px, transparent 1px)," +
            "linear-gradient(90deg, var(--grid-major) 1px, transparent 1px)",
          backgroundSize: "64px 64px, 64px 64px, 256px 256px, 256px 256px",
        }}
      />

      {/* left rail */}
      <span
        aria-hidden
        className="label pointer-events-none fixed left-3 top-1/2 z-[6] hidden -translate-y-1/2 md:block"
        style={{ writingMode: "vertical-rl", transform: "translateY(-50%) rotate(180deg)" }}
      >
        daylight os · creative + full-stack
      </span>

      {/* right rail */}
      <span
        aria-hidden
        className="label pointer-events-none fixed right-3 top-1/2 z-[6] hidden -translate-y-1/2 md:block"
        style={{ writingMode: "vertical-rl" }}
      >
        uzbekistan · 41.31°n 69.24°e
      </span>
    </>
  );
}
