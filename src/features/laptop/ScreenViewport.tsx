import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

// Renders children on a fixed virtual canvas (like a real 1280×800 display)
// and scales it to fit, so the inner site looks the same at any size.
export function ScreenViewport({ children, w = 1280, h = 800 }: { children: ReactNode; w?: number; h?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / w));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={ref} className="relative h-full w-full overflow-hidden">
      <div style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: "0 0" }} className={scale ? "" : "invisible"}>
        {children}
      </div>
    </div>
  );
}
