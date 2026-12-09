// Diagonal studio light beams (cheap: gradients + transform-only sway).
export function LightBeams() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      {[
        { left: "8%", w: "16%", d: "0s" },
        { left: "30%", w: "10%", d: "-3s" },
        { left: "62%", w: "20%", d: "-6s" },
      ].map((b) => (
        <div
          key={b.left}
          className="beam absolute -top-[30%] h-[160%]"
          style={{
            left: b.left,
            width: b.w,
            animationDelay: b.d,
            background: "linear-gradient(to bottom, color-mix(in oklab, var(--color-text) 8%, transparent), color-mix(in oklab, var(--color-text) 2%, transparent) 55%, transparent 75%)",
          }}
        />
      ))}
    </div>
  );
}
