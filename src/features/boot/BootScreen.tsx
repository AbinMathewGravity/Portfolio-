import { m } from "motion/react";
import { useEffect, useState } from "react";

const LINES = [
  "> booting workspace.os v0.1",
  "> mounting ~/projects ............ ok",
  "> loading engineer.profile ........ ok",
  "> starting renderer ............... ok",
  "> welcome.",
];

// Fake boot log. Runs once per session. Click/any key to skip.
export function BootScreen({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (n >= LINES.length) { const t = setTimeout(onDone, 400); return () => clearTimeout(t); }
    const t = setTimeout(() => setN((v) => v + 1), 280);
    return () => clearTimeout(t);
  }, [n, onDone]);

  useEffect(() => {
    const skip = () => onDone();
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, [onDone]);

  return (
    <m.div
      onClick={onDone}
      exit={{ opacity: 0, filter: "blur(8px)" }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-50 grid place-items-center bg-void font-mono text-sm"
    >
      <div className="w-[min(90vw,560px)] space-y-1">
        {LINES.slice(0, n).map((l, i) => (
          <p key={i} className={i === LINES.length - 1 ? "text-primary" : "text-accent-text"}>{l}</p>
        ))}
        <span className="inline-block h-4 w-2 animate-pulse bg-primary-soft" />
        <p className="pt-6 text-xs text-mute">press any key to skip</p>
      </div>
    </m.div>
  );
}
