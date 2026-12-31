import { AnimatePresence, m } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { experience, profile } from "@/content/profile";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { cn } from "@/shared/lib/cn";
import { copyText, downloadVCard, links, localTime, prettyPhone } from "@/shared/lib/contact";
import { EASE_OUT, reveal } from "@/shared/lib/motion";
import { durationSince } from "@/shared/lib/time";
import { useTilt } from "@/shared/hooks/useTilt";
import { projects } from "@/content/projects";
import { Icon, type IconName } from "@/shared/ui/Icon";
import { PulseDot } from "@/shared/ui/PulseDot";
import { SendOptions } from "@/shared/ui/SendOptions";
import { useToast } from "@/shared/ui/Toast";
import { PHOTO } from "@/shared/lib/asset";
import { color } from "@/shared/theme";
import { HOVER_FILL, PixelReveal } from "@/shared/ui/fx";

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
 * A two-sided smoked-glass business card with lime foil.
 * Front: who I am. Back: every way to reach me, all visible, every row works.
 * Both faces share one grid cell, so the card is always as tall as its fullest side
 * — nothing gets cut off. Flip = card lifts, turns over, settles.
 */
export function VisitingCard() {
  const [flipped, setFlipped] = useState(false);
  const [turns, setTurns] = useState(0);
  const [sheet, setSheet] = useState<Sheet>(null);
  const tilt = useTilt(8);
  const flip = () => { setSheet(null); setFlipped((f) => !f); setTurns((t) => t + 1); };

  return (
    <m.div {...reveal(0)} className="pb-6">
      <div className="relative mx-auto max-w-[560px]" style={{ perspective: 1400 }}>
        {/* soft shadow on the "desk" that shrinks while the card is lifted */}
        <m.div
          key={`shadow-${turns}`}
          aria-hidden
          initial={false}
          animate={turns ? { scale: [1, 0.86, 1], opacity: [0.7, 0.35, 0.7] } : {}}
          transition={{ duration: 0.9, ease: EASE_OUT }}
          className="absolute inset-x-6 -bottom-5 h-10 rounded-[50%] bg-black/70 blur-xl"
        />
        {/* lift: up and a little bigger mid-turn */}
        <m.div
          key={`lift-${turns}`}
          initial={false}
          animate={turns ? { y: [0, -18, 0], scale: [1, 1.04, 1] } : {}}
          transition={{ duration: 0.9, ease: EASE_OUT }}
        >
          <m.div
            onPointerMove={tilt.onPointerMove}
            onPointerLeave={tilt.reset}
            style={tilt.style}
            className="group/card"
          >
            <m.div
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
              className="relative"
              style={{ transformStyle: "preserve-3d" }}
            >
              <Face side="front" onClick={flip} hidden={flipped}><Front /></Face>
              <Face side="back" hidden={!flipped}><Back sheet={sheet} setSheet={setSheet} onFlip={flip} /></Face>
            </m.div>
          </m.div>
        </m.div>

        {/* action dock: sits on the card's bottom edge, small, part of the card */}
        <div className="absolute -bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-primary/30 bg-void/90 p-1 shadow-[0_10px_30px_-10px_black] backdrop-blur">
          <button
            type="button"
            onClick={flip}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-primary transition hover:bg-primary hover:text-void"
          >
            <m.span animate={{ rotate: turns * 180 }} transition={{ duration: 0.9, ease: EASE_OUT }} className="inline-block">↻</m.span>
            {flipped ? "front" : "contact"}
          </button>
          <span className="h-4 w-px bg-line" />
          <button
            type="button"
            onClick={downloadVCard}
            title="Save my contact (.vcf) to your phone or address book"
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] text-mute transition hover:bg-accent-soft hover:text-white"
          >
            <Icon name="download" size={12} /> save
          </button>
        </div>
      </div>

    </m.div>
  );
}

function Face({ side, children, onClick, hidden }: { side: "front" | "back"; children: ReactNode; onClick?: () => void; hidden: boolean }) {
  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick && !hidden ? 0 : -1}
      onKeyDown={onClick ? (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onClick()) : undefined}
      aria-hidden={hidden}
      aria-label={onClick ? "Business card — flip for contact details" : undefined}
      className={cn(
        "flex overflow-hidden rounded-2xl p-px [backface-visibility:hidden] [-webkit-backface-visibility:hidden]",
        "shadow-[0_40px_80px_-30px_rgb(0_0_0/0.95)]",
        // front sits in the page flow and sets the card size (min height fits the back's 4 contacts);
        // back is pinned exactly on top of it, turned away
        side === "front"
          ? "relative min-h-[520px] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary sm:min-h-[400px]"
          : "absolute inset-0 [transform:rotateY(180deg)]",
        hidden && "pointer-events-none",
      )}
      // foil edge: lime → transparent → cobalt, like light catching the card's rim
      style={{ background: `linear-gradient(135deg, ${color.primary}, transparent 30%, transparent 65%, ${color.accentSoft})` }}
    >
      <div
        className="relative flex flex-1 flex-col overflow-hidden rounded-[15px]"
        // smoked glass: dark, see-through-ish, with a faint cobalt depth
        style={{ background: `radial-gradient(120% 120% at 100% 0%, color-mix(in oklab, ${color.accent} 22%, ${color.deep}) 0%, ${color.deep} 45%, ${color.void} 100%)` }}
      >
        {/* glass sheen that slides across on hover */}
        <div aria-hidden className="pointer-events-none absolute -inset-y-10 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent transition-transform duration-1000 ease-out group-hover/card:translate-x-[420%]" />
        <div className="noise pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-soft-light" />
        <div className="relative flex flex-1 flex-col overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

/** Foil monogram in a hex badge. */
function Emblem() {
  return (
    <div className="relative mx-auto grid h-24 w-24 place-items-center sm:h-28 sm:w-28">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full drop-shadow-[0_0_18px_color-mix(in_oklab,var(--color-primary)_35%,transparent)]" aria-hidden>
        <defs>
          <linearGradient id="foil" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={color.primarySoft} />
            <stop offset="0.5" stopColor={color.primary} />
            <stop offset="1" stopColor={color.primaryDim} />
          </linearGradient>
        </defs>
        <polygon points="50,3 92,27 92,73 50,97 8,73 8,27" fill="none" stroke="url(#foil)" strokeWidth="2" />
        <polygon points="50,12 84,31.5 84,68.5 50,88 16,68.5 16,31.5" fill="none" stroke="url(#foil)" strokeWidth="0.8" opacity="0.6" />
      </svg>
      <span className="foil-text font-display text-3xl font-bold tracking-tight sm:text-4xl">AM</span>
    </div>
  );
}

/* ---------- front: identity ---------- */
function Front() {
  const job = experience[0];
  return (
    <div className="flex flex-1 flex-col p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <span className="relative h-11 w-11 shrink-0 rounded-full bg-gradient-to-br from-primary via-accent to-accent-soft p-[2px]">
          <PixelReveal className="h-full w-full overflow-hidden rounded-full" cols={6} rows={6}>
            <img src={PHOTO.portrait} alt={profile.name} width={44} height={44} loading="lazy" decoding="async" className="h-full w-full rounded-full object-cover object-[50%_18%]" />
          </PixelReveal>
        </span>
        <span className="flex items-center gap-2 rounded-full border border-primary/60 bg-primary/10 px-3 py-1 font-mono text-[11px] text-primary">
          <PulseDot /> open to work
        </span>
      </div>

      <div className="my-6 text-center sm:my-5">
        <Emblem />
        <h3 className="foil-text mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">{profile.name}</h3>
        <p className="mt-1 text-sm text-text/80">{profile.role}</p>
        <p className="font-mono text-[11px] text-mute">{job.title} · {job.company}</p>
      </div>

      <div className="mt-auto grid grid-cols-3 items-end gap-2 border-t border-primary/20 pt-3">
        <Stat value={durationSince(job.start).replace(" mo", "m").replace(" yrs", "y").replace(" yr", "y")} label="experience" />
        <span />
        <Stat value={String(projects.length)} label="products built" right />
      </div>
    </div>
  );
}

function Stat({ value, label, right }: { value: string; label: string; right?: boolean }) {
  return (
    <div className={right ? "text-right" : ""}>
      <p className="foil-text font-display text-xl font-bold leading-none">{value}</p>
      <p className="mt-1 font-mono text-[10px] text-mute">{label}</p>
    </div>
  );
}

/* ---------- back: contact details, every row does something ---------- */
function Back({ sheet, setSheet, onFlip }: { sheet: Sheet; setSheet: (s: Sheet) => void; onFlip: () => void }) {
  const toast = useToast();
  const touch = useMediaQuery("(pointer: coarse)");
  const { time, awake } = useLocalStatus();
  const copy = async (label: string, text: string) => toast((await copyText(text)) ? `${label} copied ✓` : "Copy blocked — select it manually");

  return (
    <div className="flex flex-1 flex-col p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-primary/80">Get in touch</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-mute"><Icon name="pin" size={13} /> {profile.location}, India</p>
        </div>
        <button type="button" onClick={onFlip} aria-label="Flip to the front" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-mute transition hover:border-primary hover:text-primary">↻</button>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Tile icon="mail" label="Email" value={profile.email} action="write or copy" onClick={() => setSheet("email")} />
        {touch ? (
          <Tile icon="call" label="Phone" value={prettyPhone()} action="tap to call" href={links.tel()} />
        ) : (
          <Tile icon="call" label="Phone" value={prettyPhone()} action="call · copy · chat" onClick={() => setSheet("phone")} />
        )}
        <Tile icon="whatsapp" label="WhatsApp" value={prettyPhone()} action="open chat" href={links.whatsapp()} external />
        <Tile icon="linkedin" label="LinkedIn" value="Abin Mathew Thakadiyel" action="view profile" href={links.linkedin()} external />
      </div>

      <p className={cn("mt-4 flex items-center gap-1.5 border-t border-primary/20 pt-3 font-mono text-[11px]", awake ? "text-primary" : "text-mute")}>
        <Icon name="clock" size={13} /> {time} IST · {awake ? "I usually reply within a few hours" : "after hours — I'll reply in the morning"}
      </p>

      {/* option sheet slides up over the back */}
      <AnimatePresence>
        {sheet && (
          <m.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-primary/40 bg-card/[0.98] p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-semibold">{sheet === "email" ? `Email ${profile.email}` : `Phone ${prettyPhone()}`}</p>
              <button onClick={() => setSheet(null)} className="font-mono text-xs text-mute hover:text-text">close ✕</button>
            </div>
            {sheet === "email" ? (
              <SendOptions subject="Hi Abin" body="" copyValue={profile.email} whatsappText="Hi Abin, I saw your portfolio." />
            ) : (
              <div className="grid gap-2 sm:grid-cols-3">
                <a href={links.whatsapp()} target="_blank" rel="noreferrer" className="rounded-lg border border-line bg-void-2 px-3 py-2 text-sm hover:border-primary-soft/60">
                  WhatsApp <span className="block font-mono text-[10px] text-mute">works from desktop</span>
                </a>
                <button onClick={() => copy("Phone", profile.phone)} className="rounded-lg border border-line bg-void-2 px-3 py-2 text-left text-sm hover:border-primary/60">
                  Copy number <span className="block font-mono text-[10px] text-mute">{prettyPhone()}</span>
                </button>
                <a href={links.tel()} className="rounded-lg border border-line bg-void-2 px-3 py-2 text-sm hover:border-accent-soft/60">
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

/** One way to reach me: big enough to read in full, the whole tile is the button. */
function Tile({ icon, label, value, action, href, external, onClick }: {
  icon: IconName; label: string; value: string; action: string; href?: string; external?: boolean; onClick?: () => void;
}) {
  const body = (
    <>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary"><Icon name={icon} size={17} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-[10px] uppercase tracking-widest text-mute">{label}</span>
        <span className="block break-words text-sm font-medium leading-snug text-text">{value}</span>
        <span className="mt-0.5 block font-mono text-[10px] text-primary/80 transition group-hover:text-primary">{action} →</span>
      </span>
    </>
  );
  const cls = `${HOVER_FILL} group flex w-full items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-left transition hover:border-primary/40`;
  if (href) return <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} className={cls}>{body}</a>;
  return <button type="button" onClick={onClick} className={cls}>{body}</button>;
}
