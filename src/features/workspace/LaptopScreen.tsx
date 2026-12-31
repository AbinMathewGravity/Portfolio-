import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScreenViewport } from "@/features/laptop/ScreenViewport";
import { TerminalView } from "@/features/terminal/TerminalView";
import type { Line } from "@/features/terminal/commands";
import { AVATAR, SiteView } from "./SiteView";

const INTRO = ["whoami", "neofetch"] as const;
type Mode = "terminal" | "site";

export function LaptopScreen({ powered }: { powered: boolean }) {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>(reduce ? "site" : "terminal");
  const introDone = useRef(Boolean(reduce));
  const userPicked = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const pick = useCallback((m: Mode) => { userPicked.current = true; setMode(m); }, []);
  const onIntroDone = useCallback(() => {
    introDone.current = true;
    timer.current = window.setTimeout(() => !userPicked.current && setMode("site"), 1500);
  }, []);
  const intercept = useCallback(
    (cmd: string): Line[] | null => {
      if (cmd === "exit" || cmd === "gui" || cmd === "startx") { setTimeout(() => pick("site"), 400); return [{ kind: "dim", text: "starting gui..." }]; }
      return null;
    },
    [pick],
  );

  if (!powered) return <div className="h-full w-full bg-black" />;

  return (
    <m.div
      initial={{ opacity: 0, scaleY: 0.02 }}
      animate={{ opacity: 1, scaleY: 1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="h-full w-full"
    >
      <ScreenViewport>
        <div className="flex h-full flex-col bg-void">
          <BrowserBar mode={mode} onPick={pick} />
          <div className="relative min-h-0 flex-1">
            <AnimatePresence mode="wait" initial={false}>
              {mode === "site" ? (
                <m.div key="site" className="absolute inset-0" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                  <SiteView onTerminal={() => pick("terminal")} />
                </m.div>
              ) : (
                <m.div key="term" className="absolute inset-0 bg-code" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <TerminalView
                    script={introDone.current ? undefined : INTRO}
                    onScriptDone={onIntroDone}
                    intercept={intercept}
                    className="h-full p-8 text-[19px] leading-relaxed"
                  />
                  <p className="absolute bottom-4 right-6 font-mono text-[14px] text-mute">type <span className="text-primary">exit</span> for gui</p>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </ScreenViewport>
    </m.div>
  );
}

function BrowserBar({ mode, onPick }: { mode: Mode; onPick: (m: Mode) => void }) {
  const tab = (m: Mode, label: string) => (
    <button
      onClick={() => onPick(m)}
      className={`rounded-t-lg px-5 py-2 font-mono text-[15px] transition ${mode === m ? "bg-panel text-text" : "text-mute hover:text-text"}`}
    >
      {label}
    </button>
  );
  return (
    <div className="shrink-0 border-b border-line bg-void-2">
      <div className="flex items-end gap-2 px-4 pt-2">
        <span className="mb-3 mr-3 flex gap-2">
          <i className="h-3.5 w-3.5 rounded-full bg-primary" />
          <i className="h-3.5 w-3.5 rounded-full bg-primary-soft" />
          <i className="h-3.5 w-3.5 rounded-full bg-accent-soft" />
        </span>
        {tab("site", "◆ abin.dev")}
        {tab("terminal", ">_ zsh")}
        {/* browser profile */}
        <span className="mb-1.5 ml-auto flex items-center gap-2 rounded-full border border-line bg-panel py-1 pl-1 pr-3">
          <img src={AVATAR} alt="Abin Mathew" width={32} height={32} className="h-8 w-8 rounded-full object-cover ring-2 ring-primary" />
          <span className="font-mono text-[14px] text-mute">abin</span>
        </span>
      </div>
      <div className="bg-panel px-4 py-2">
        <div className="rounded-md bg-void-2 px-4 py-1.5 font-mono text-[15px] text-mute">
          {mode === "site" ? "https://abin.dev" : "abin@workspace: ~"}
        </div>
      </div>
    </div>
  );
}
