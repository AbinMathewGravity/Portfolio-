import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { profile } from "@/content/profile";
import { COMMAND_NAMES, runCommand, welcome, type Ask, type CommandResult, type Line } from "./commands";

export type TerminalHandle = { run: (cmd: string) => void; cancel: () => void; focus: () => void };

type Props = {
  ref?: Ref<TerminalHandle>;
  /** commands auto-typed on mount (keep array identity stable) */
  script?: readonly string[];
  onScriptDone?: () => void;
  /** handle host-specific commands first; return lines to stop default handling */
  intercept?: (cmd: string) => Line[] | null;
  /** tells the host when a guided question (e.g. send) is waiting for an answer */
  onAskChange?: (asking: boolean) => void;
  className?: string;
};

const COLOR: Record<Line["kind"], string> = {
  in: "text-text",
  out: "text-text/80",
  err: "text-primary-soft",
  accent: "text-primary",
  dim: "text-mute",
};

function Prompt({ ask }: { ask?: string }) {
  if (ask) return <span className="mr-2 shrink-0 text-primary-soft">{ask}</span>;
  return (
    <span className="mr-2 shrink-0">
      <span className="text-primary">{profile.handle}</span>
      <span className="text-mute">@</span>
      <span className="text-accent-text">workspace</span>
      <span className="text-mute">:~$</span>
    </span>
  );
}

export function TerminalView({ ref, script, onScriptDone, intercept, onAskChange, className = "" }: Props) {
  const [lines, setLines] = useState<Line[]>(
    script?.length ? [] : welcome(),
  );
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(Boolean(script?.length));
  const [ask, setAsk] = useState<Ask | null>(null);
  const askRef = useRef<Ask | null>(null);
  const history = useRef<string[]>([]);
  const hIdx = useRef(-1);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const doneRef = useRef(onScriptDone);
  const interceptRef = useRef(intercept);
  const askCb = useRef(onAskChange);
  useEffect(() => { doneRef.current = onScriptDone; interceptRef.current = intercept; askCb.current = onAskChange; });
  useEffect(() => { askCb.current?.(Boolean(ask)); }, [ask]);

  const apply = useCallback((echo: Line, res: CommandResult) => {
    if (res === "clear") { askRef.current = null; setAsk(null); setLines([]); return; }
    const next = Array.isArray(res) ? null : res.ask;
    const body = Array.isArray(res) ? res : res.lines;
    askRef.current = next;
    setAsk(next);
    setLines((l) => [...l, echo, ...body]);
  }, []);

  const exec = useCallback((raw: string, asCommand = false) => {
    const cmd = raw.trim();
    hIdx.current = -1;
    // a click (chip / line) is always a command: drop any half-done guided question first
    if (asCommand && askRef.current) {
      askRef.current = null;
      setAsk(null);
      setLines((l) => [...l, { kind: "dim", text: "^C cancelled" }]);
    }
    // typed answer to a guided question
    const pending = askRef.current;
    if (pending) {
      apply({ kind: "dim", text: `${pending.prompt} ${cmd}` }, pending.next(cmd));
      return;
    }
    if (cmd) history.current.unshift(cmd);
    if (cmd === "history") {
      apply({ kind: "in", text: cmd }, history.current.slice(1).reverse().map((h, i) => ({ kind: "out", text: `${String(i + 1).padStart(3)}  ${h}` })));
      return;
    }
    apply({ kind: "in", text: cmd }, interceptRef.current?.(cmd) ?? runCommand(cmd));
  }, [apply]);

  const cancel = () => {
    if (!askRef.current) return;
    askRef.current = null;
    setAsk(null);
    setValue("");
    setLines((l) => [...l, { kind: "dim", text: "^C cancelled" }]);
  };

  useImperativeHandle(ref, () => ({ run: (c: string) => exec(c, true), cancel: () => cancel(), focus: () => input.current?.focus({ preventScroll: true }) }), [exec]);

  const clickLine = (l: Line) => (e: React.MouseEvent) => {
    e.stopPropagation();
    if (busy) return;
    if (l.run) exec(l.run, true);
    else if (l.fill) { setValue(l.fill); input.current?.focus({ preventScroll: true }); }
  };

  // Keep newest line visible inside the box only; never scroll the page.
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  // Auto-type intro script.
  useEffect(() => {
    if (!script?.length) return;
    let cancelled = false;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(() => !cancelled && fn(), ms));
    let t = 400;
    for (const cmd of script) {
      for (let i = 1; i <= cmd.length; i++) { const v = cmd.slice(0, i); at(t, () => setValue(v)); t += 55; }
      t += 300;
      at(t, () => { setValue(""); exec(cmd); });
      t += 900;
    }
    at(t, () => { setBusy(false); doneRef.current?.(); });
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, [script, exec]);

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const h = history.current;
    if (e.key === "ArrowUp") { e.preventDefault(); hIdx.current = Math.min(hIdx.current + 1, h.length - 1); setValue(h[hIdx.current] ?? ""); }
    else if (e.key === "ArrowDown") { e.preventDefault(); hIdx.current = Math.max(hIdx.current - 1, -1); setValue(hIdx.current < 0 ? "" : h[hIdx.current]); }
    else if (e.key === "Tab") {
      e.preventDefault();
      const hits = COMMAND_NAMES.filter((c) => c.startsWith(value.trim().toLowerCase()));
      if (hits.length === 1) setValue(hits[0] + " ");
      else if (hits.length > 1) setLines((l) => [...l, { kind: "dim", text: hits.join("  ") }]);
    } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); setLines([]); }
    else if ((e.key === "c" && e.ctrlKey && !window.getSelection()?.toString()) || e.key === "Escape") { if (askRef.current) { e.preventDefault(); cancel(); } }
  };

  return (
    <div
      ref={log}
      onClick={() => input.current?.focus({ preventScroll: true })}
      role="log"
      aria-live="polite"
      className={`crt relative cursor-text overflow-y-auto overscroll-contain font-mono ${className}`}
    >
      {lines.map((l, i) =>
        l.kind === "in" ? (
          <p key={i} className="mt-2 flex whitespace-pre-wrap"><Prompt /><span className={COLOR.in}>{l.text}</span></p>
        ) : l.href ? (
          <p key={i} className="whitespace-pre-wrap">
            <a
              href={l.href}
              onClick={(e) => e.stopPropagation()}
              {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
              className={`${COLOR[l.kind]} underline decoration-line underline-offset-4 hover:text-primary hover:decoration-primary`}
            >
              {l.text}
            </a>
          </p>
        ) : l.run || l.fill ? (
          <button
            key={i}
            type="button"
            onClick={clickLine(l)}
            title={l.run ? `run: ${l.run}` : `type: ${l.fill}…`}
            className={`group block w-full whitespace-pre-wrap rounded text-left ${COLOR[l.kind]} transition hover:bg-primary/10 hover:text-primary`}
          >
            {l.text}
            <span className="ml-2 text-primary opacity-0 transition group-hover:opacity-100">↵</span>
          </button>
        ) : (
          <p key={i} className={`whitespace-pre-wrap ${COLOR[l.kind]}`}>{l.text}</p>
        ),
      )}
      <form onSubmit={(e) => { e.preventDefault(); if (!busy) { exec(value); setValue(""); } }} className="mt-2 flex items-center">
        <Prompt ask={ask?.prompt} />
        <input
          ref={input}
          value={value}
          readOnly={busy}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKey}
          aria-label="terminal input"
          placeholder={busy ? "" : ask ? "type your answer · Esc to cancel" : "type a command or a question…"}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          className="min-w-0 flex-1 bg-transparent text-text caret-primary-soft outline-none placeholder:text-mute/50"
        />
      </form>
    </div>
  );
}
