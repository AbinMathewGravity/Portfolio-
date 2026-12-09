import { AnimatePresence, m } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { experience, profile } from "@/content/profile";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { cn } from "@/shared/lib/cn";
import { copyText, downloadVCard, links, localTime, prettyPhone } from "@/shared/lib/contact";
import { reveal } from "@/shared/lib/motion";
import { Icon, type IconName } from "@/shared/ui/Icon";
import { PulseDot } from "@/shared/ui/PulseDot";
import { SendOptions } from "@/shared/ui/SendOptions";
import { useToast } from "@/shared/ui/Toast";
import { PHOTO } from "@/shared/lib/asset";

/** Live Kerala time + whether it's a good moment to reach me. */
function useLocalStatus() {
  const [time, setTime] = useState(localTime);
  useEffect(() => {
    const t = setInterval(() => setTime(localTime()), 30_000);
    return () => clearInterval(t);
  }, []);
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: profile.timezone }).format(new Date()));
  return { time, awake: hour >= 8 && hour < 22 };
}

type Sheet = null | "email" | "phone";

/**
 * A real two-sided business card. Front: who I am + status. Back: how to reach me.
 * Click the card (or the flip button) to turn it over.
 */
export function VisitingCard() {
  const [flipped, setFlipped] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const flip = () => { setSheet(null); setFlipped((f) => !f); };

  return (
    <m.div {...reveal(0)}>
      {/* the card, resting on the "desk" with a second card peeking behind */}
      <div className="relative mx-auto max-w-[560px]" style={{ perspective: 1600 }}>
        <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-[3deg] rounded-[14px] border border-line bg-panel" aria-hidden />
        <m.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 70, damping: 14 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative aspect-[1/1.3] -rotate-[1.5deg] transition-[rotate] duration-500 hover:rotate-0 sm:aspect-[1.75/1]"
        >
          <Face side="front" onClick={flip}><Front /></Face>
          <Face side="back"><Back sheet={sheet} setSheet={setSheet} /></Face>
        </m.div>
      </div>

      <div className="mx-auto mt-6 flex max-w-[560px] gap-3">
        <button onClick={flip} className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-orange/50 bg-orange/10 py-3 text-sm font-medium text-orange transition hover:bg-orange/20">
          ↻ {flipped ? "See the front" : "Flip for contact details"}
        </button>
        <button onClick={downloadVCard} className="flex items-center justify-center gap-2 rounded-xl border border-line bg-panel px-4 py-3 text-sm transition hover:border-blue/60 hover:text-blue-glow">
          <Icon name="download" size={16} /> Save contact
        </button>
      </div>
    </m.div>
  );
}

function Face({ side, children, onClick }: { side: "front" | "back"; children: ReactNode; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "absolute inset-0 overflow-hidden rounded-[14px] border border-white/10 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.9),0_0_0_1px_rgb(0_0_0/0.6)] [backface-visibility:hidden]",
        side === "front" ? "cursor-pointer" : "[transform:rotateY(180deg)]",
      )}
      style={{
        // matte card stock: soft gradient + fine paper grain
        background: "radial-gradient(120% 90% at 0% 0%, var(--color-card-hi) 0%, var(--color-card) 55%, var(--color-deep) 100%)",
      }}
    >
      <div className="noise pointer-events-none absolute inset-0 opacity-[0.08] mix-blend-soft-light" />
      {/* foil edge stripe */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-orange via-yellow to-orange opacity-90" />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

/* ---------- front: identity + status ---------- */
function Front() {
  const job = experience[0];
  return (
    <div className="flex h-full flex-col p-6 pl-8 sm:p-7 sm:pl-9">
      <div className="flex items-start justify-between gap-3">
        <span className="foil-text font-mono text-2xl font-bold">AM/</span>
        <span className="flex items-center gap-2 rounded-full border border-orange/60 bg-orange/15 px-3 py-1.5 text-xs font-semibold text-orange">
          <PulseDot /> <span>Open to work</span>
        </span>
      </div>

      <div className="mt-auto flex flex-col gap-5 sm:flex-row sm:items-end">
        <div className="relative h-28 w-28 shrink-0 sm:h-32 sm:w-32">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-orange via-purple to-blue p-[3px]">
            <img src={PHOTO.portrait} alt={profile.name} width={128} height={128} loading="lazy" decoding="async" className="h-full w-full rounded-full object-cover object-[50%_18%]" />
          </div>
          <span className="absolute bottom-1 right-1 grid h-8 w-8 place-items-center rounded-full border-2 border-card bg-orange text-void" title={profile.availability}>
            <Icon name="briefcase" size={15} />
          </span>
        </div>
        <div className="min-w-0">
          <h3 className="text-3xl font-bold leading-none tracking-tight sm:text-[2.6rem]">{profile.name}</h3>
          <p className="mt-2 font-mono text-sm text-blue-glow">{profile.role}</p>
          <p className="mt-1 text-sm text-mute">{job.title} · {job.company}</p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-mute">
        <span>React · React Native · .NET</span>
        <span className="text-orange">tap to flip ↻</span>
      </div>
    </div>
  );
}

/* ---------- back: contact details, every row does something ---------- */
function Back({ sheet, setSheet }: { sheet: Sheet; setSheet: (s: Sheet) => void }) {
  const toast = useToast();
  const touch = useMediaQuery("(pointer: coarse)");
  const { time, awake } = useLocalStatus();
  const copy = async (label: string, text: string) => toast((await copyText(text)) ? `${label} copied ✓` : "Copy blocked — select it manually");

  return (
    <div className="flex h-full flex-col p-6 pl-8 sm:p-7 sm:pl-9">
      <div className="flex items-center justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-mute">Get in touch</p>
        <span className={cn("flex items-center gap-1.5 font-mono text-[11px]", awake ? "text-orange" : "text-mute")}>
          <Icon name="clock" size={13} /> {time} IST · {awake ? "available" : "after hours"}
        </span>
      </div>

      <div className="mt-4 grid flex-1 content-center gap-1">
        <Row icon="mail" label="Email" value={profile.email} action="write / copy" onClick={() => setSheet("email")} />
        {touch ? (
          <Row icon="call" label="Phone" value={prettyPhone()} action="call" href={links.tel()} />
        ) : (
          <Row icon="call" label="Phone" value={prettyPhone()} action="options" onClick={() => setSheet("phone")} />
        )}
        <Row icon="whatsapp" label="WhatsApp" value="Chat with me" action="open" href={links.whatsapp()} external />
        <Row icon="linkedin" label="LinkedIn" value="abin-mathew-thakadiyel" action="open" href={links.linkedin()} external />
        <Row icon="pin" label="Based in" value={`${profile.location}, India`} />
      </div>

      {/* option sheet slides up over the back */}
      <AnimatePresence>
        {sheet && (
          <m.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-orange/40 bg-card/[0.98] p-5 pl-8"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold">{sheet === "email" ? `Email ${profile.email}` : `Phone ${prettyPhone()}`}</p>
              <button onClick={() => setSheet(null)} className="font-mono text-xs text-mute hover:text-text">close ✕</button>
            </div>
            {sheet === "email" ? (
              <SendOptions subject="Hi Abin" body="" copyValue={profile.email} whatsappText="Hi Abin, I saw your portfolio." />
            ) : (
              <div className="grid gap-2 sm:grid-cols-3">
                <a href={links.whatsapp()} target="_blank" rel="noreferrer" className="rounded-lg border border-line bg-void-2 px-3 py-2 text-sm hover:border-yellow/60">
                  WhatsApp <span className="block font-mono text-[10px] text-mute">works from desktop</span>
                </a>
                <button onClick={() => copy("Phone", profile.phone)} className="rounded-lg border border-line bg-void-2 px-3 py-2 text-left text-sm hover:border-orange/60">
                  Copy number <span className="block font-mono text-[10px] text-mute">{prettyPhone()}</span>
                </button>
                <a href={links.tel()} className="rounded-lg border border-line bg-void-2 px-3 py-2 text-sm hover:border-blue/60">
                  Call <span className="block font-mono text-[10px] text-mute">needs a phone app</span>
                </a>
              </div>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({ icon, label, value, action, href, external, onClick }: {
  icon: IconName; label: string; value: string; action?: string; href?: string; external?: boolean; onClick?: () => void;
}) {
  const body = (
    <>
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/5 text-orange"><Icon name={icon} size={16} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-[10px] uppercase tracking-widest text-mute">{label}</span>
        <span className="block truncate text-sm">{value}</span>
      </span>
      {action && <span className="shrink-0 font-mono text-[11px] text-orange opacity-70 transition group-hover:opacity-100">{action} →</span>}
    </>
  );
  const cls = "group flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition hover:bg-white/5";
  if (href) return <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} className={cls}>{body}</a>;
  if (onClick) return <button type="button" onClick={onClick} className={cls}>{body}</button>;
  return <div className={cls}>{body}</div>;
}
