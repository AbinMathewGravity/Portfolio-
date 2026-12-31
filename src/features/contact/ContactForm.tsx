import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { EMAIL_RE, mailParts, newKey, sendMessage, type Message, type SendFail } from "@/shared/lib/contact";
import { useToast } from "@/shared/ui/Toast";
import { SendOptions } from "@/shared/ui/SendOptions";
import { HOVER_FILL, Magnetic } from "@/shared/ui/fx";
import { reveal } from "@/shared/lib/motion";

const TOPICS = ["Job opportunity", "Freelance project", "Collaboration", "Just saying hi"];
const MAX = 1000;
const COOLDOWN_S = 30;

/* ---------- right: message form ---------- */
type Errors = Partial<Record<keyof Message, string>>;
type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; reason: SendFail };

const FAIL_TEXT: Record<SendFail, string> = {
  needs_activation: "My inbox isn't switched on yet — send it with one tap below instead.",
  rate_limited: "Too many messages right now. Send it with one tap below, or retry in a few minutes.",
  network: "Couldn't reach the server. Check your connection and retry — or send it below.",
  server: "Something went wrong on my side. Retry, or send it with one tap below.",
};

function validate(msg: Message): Errors {
  const e: Errors = {};
  if (msg.name.trim().length < 2) e.name = "Please add your name.";
  if (!EMAIL_RE.test(msg.email.trim())) e.email = "That email doesn't look right.";
  if (msg.body.trim().length < 10) e.body = "A little more detail, please (10+ characters).";
  return e;
}

const EMPTY: Message = { name: "", email: "", topic: TOPICS[0], body: "" };

export function ContactForm() {
  const [msg, setMsg] = useState<Message>(EMPTY);
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [cooldown, setCooldown] = useState(0);
  const key = useRef(newKey()); // one idempotency key per message, reused on retry
  const trap = useRef<HTMLInputElement>(null); // honeypot for bots
  const toast = useToast();

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const errors = validate(msg);
  const show = (k: keyof Message) => (touched ? errors[k] : undefined);
  const set = (k: keyof Message) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setMsg((s) => ({ ...s, [k]: e.target.value.slice(0, k === "body" ? MAX : 120) }));
    if (status.kind === "error") setStatus({ kind: "idle" });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(errors).length || status.kind === "sending" || cooldown > 0) return;
    if (trap.current?.value) { setStatus({ kind: "sent" }); return; } // silently drop bots
    setStatus({ kind: "sending" });
    const res = await sendMessage({ ...msg, name: msg.name.trim(), email: msg.email.trim(), body: msg.body.trim() }, key.current);
    if (res.ok) {
      setStatus({ kind: "sent" });
      setCooldown(COOLDOWN_S);
      key.current = newKey();
      toast("Message sent ✓");
    } else {
      setStatus({ kind: "error", reason: res.reason });
      if (import.meta.env.DEV) console.warn("[contact] send failed", res); // requestId for tracing
    }
  };

  const reset = () => { setMsg(EMPTY); setTouched(false); setStatus({ kind: "idle" }); };

  return (
    <m.div {...reveal(1)} className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="flex items-center justify-between border-b border-line px-6 py-3">
        <p className="font-medium">Send a message</p>
        <span className="font-mono text-[11px] text-mute">goes straight to my inbox</span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {status.kind === "sent" ? (
          <m.div key="sent" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-6">
            <p className="text-lg font-semibold text-primary">✓ Message sent</p>
            <p className="mt-2 text-sm text-mute">Thanks {msg.name.split(" ")[0]}! It's in my inbox — I'll reply to {msg.email}, usually within a day.</p>
            <button onClick={reset} disabled={cooldown > 0} className="mt-3 block font-mono text-xs text-mute hover:text-text disabled:opacity-50">
              {cooldown > 0 ? `write another in ${cooldown}s` : "write another →"}
            </button>
          </m.div>
        ) : (
          <m.form key="form" noValidate onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-4 p-6 sm:grid-cols-2">
            {/* honeypot: hidden from people, bots fill it */}
            <input ref={trap} name="company_website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            <Field label="Your name" error={show("name")}>
              <input value={msg.name} onChange={set("name")} autoComplete="name" className={input} placeholder="Jane Doe" />
            </Field>
            <Field label="Your email" error={show("email")}>
              <input value={msg.email} onChange={set("email")} type="email" autoComplete="email" className={input} placeholder="you@company.com" />
            </Field>
            <fieldset className="sm:col-span-2">
              <legend className="mb-1.5 font-mono text-[11px] text-mute">What's it about?</legend>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setMsg((s) => ({ ...s, topic: t }))}
                    aria-pressed={msg.topic === t}
                    className={`${HOVER_FILL} rounded-full border px-3 py-1 text-xs transition ${msg.topic === t ? "border-primary bg-primary/15 text-primary" : "border-line text-mute hover:text-text"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>
            <Field label="Message" error={show("body")} className="sm:col-span-2" hint={`${msg.body.length}/${MAX}`}>
              <textarea value={msg.body} onChange={set("body")} rows={5} className={`${input} resize-y`} placeholder="Tell me about the role, the project, or just say hi." />
            </Field>
            {status.kind === "error" && (
              <div role="alert" className="rounded-lg border border-primary-soft/40 bg-primary-soft/10 px-3 py-3 text-xs text-primary-soft sm:col-span-2">
                <p>{FAIL_TEXT[status.reason]}</p>
                {/* never a dead end: same message, pre-filled, through Gmail / Outlook / WhatsApp / copy */}
                <SendOptions
                  className="mt-3"
                  {...mailParts(msg)}
                  copyValue={`${msg.body}\n\n— ${msg.name} <${msg.email}>`}
                  whatsappText={`Hi Abin, I'm ${msg.name} (${msg.email}). ${msg.body}`}
                />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
              <Magnetic>
              <button
                type="submit"
                disabled={status.kind === "sending" || cooldown > 0}
                className="glow-primary rounded-lg bg-primary px-5 py-2.5 font-semibold text-void transition hover:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
              >
                {status.kind === "sending" ? "Sending…" : status.kind === "error" ? "Retry" : "Send message →"}
              </button>
              </Magnetic>
              <span className="font-mono text-[11px] text-mute">I only use your details to reply.</span>
            </div>
          </m.form>
        )}
      </AnimatePresence>
    </m.div>
  );
}

const input =
  "w-full rounded-lg border border-line bg-void-2 px-3 py-2 text-sm text-text placeholder:text-mute/60 outline-none transition focus:border-accent-soft/70";

function Field({ label, error, hint, className = "", children }: { label: string; error?: string; hint?: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 flex justify-between font-mono text-[11px] text-mute">
        <span>{label}</span>
        {hint && <span>{hint}</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-primary-soft">{error}</span>}
    </label>
  );
}
