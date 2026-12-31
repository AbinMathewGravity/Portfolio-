import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { BootScreen } from "@/features/boot/BootScreen";
import { Workspace } from "@/features/workspace/Workspace";
import AboutSection from "@/features/about/AboutSection";
import ProjectShowcase from "@/features/projects/ProjectShowcase";
import JourneySection from "@/features/journey/JourneySection";
import TerminalSection from "@/features/terminal/TerminalSection";
import Contact from "@/features/contact/Contact";
import { TopNav } from "@/features/nav/TopNav";
import { CursorGlow } from "@/shared/ui/CursorGlow";
import { CursorTrail } from "@/shared/ui/fx";
import { SafeSection } from "@/shared/ui/SafeSection";
import { ToastProvider } from "@/shared/ui/Toast";
import { startSmoothScroll } from "@/shared/lib/smoothScroll";

// Sections are small, so they load eagerly (keeps #anchor links working, no layout jumps).
// Use React.lazy only for something genuinely heavy (e.g. a real 3D model).
const SECTIONS = [AboutSection, ProjectShowcase, JourneySection, TerminalSection, Contact];

export function App() {
  const [booted, setBooted] = useState(() => getSession("booted") === "1");
  const finishBoot = useCallback(() => {
    setSession("booted", "1");
    setBooted(true);
  }, []);

  // Fresh visit starts at the top, unless a #section link was used.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo(0, 0);
  }, []);

  // Smooth wheel scrolling (mouse/trackpad only; off for reduced motion).
  useEffect(() => startSmoothScroll(), []);

  return (
    // LazyMotion + `m` components: only the animation features we use get bundled.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AnimatePresence>
          {!booted && (
            <BootScreen onDone={finishBoot} />
          )}
        </AnimatePresence>

        <CursorGlow />
        <CursorTrail />
        <TopNav />
        <main className="relative">
          <Workspace ready={booted} />
          {SECTIONS.map((Section, i) => (
            <SafeSection key={i}>
              <Section />
            </SafeSection>
          ))}
        </main>
      </ToastProvider>
      </MotionConfig>
    </LazyMotion>
  );
}

function getSession(key: string) {
  try { return sessionStorage.getItem(key); } catch { return null; }
}
function setSession(key: string, v: string) {
  try { sessionStorage.setItem(key, v); } catch { /* ignore */ }
}
