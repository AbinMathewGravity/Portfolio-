import { profile } from "@/content/profile";

// Contact adapter: links, copy, vCard, and message sending.
// All third-party contact details live here, so swapping a provider is one file.
export type Message = { name: string; email: string; topic: string; body: string };

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const links = {
  mail: (subject = "", body = "") =>
    `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
  tel: () => `tel:${profile.phone}`,
  whatsapp: (text = "Hi Abin, I saw your portfolio.") =>
    `https://wa.me/${profile.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`,
  linkedin: () => profile.socials.find((s) => s.label === "LinkedIn")?.href ?? "",
  // Web mail composers — work on any desktop, even with no mail app set up.
  gmail: (subject = "", body = "") =>
    `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
  outlook: (subject = "", body = "") =>
    `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(profile.email)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
};

export function prettyPhone(e164 = profile.phone) {
  const d = e164.replace(/\D/g, "");
  return d.length === 12 ? `+${d.slice(0, 2)} ${d.slice(2, 7)} ${d.slice(7)}` : e164;
}

/** Subject + body for a visitor's message. */
export function mailParts(m: Message) {
  return { subject: `[Portfolio] ${m.topic} — ${m.name}`, body: `${m.body}\n\n— ${m.name}\n${m.email}` };
}

export function composeMail(m: Message) {
  const { subject, body } = mailParts(m);
  return links.mail(subject, body);
}

/* ---------- real sending (optional backend) ----------
   Set VITE_CONTACT_ENDPOINT in .env to any endpoint that accepts a JSON POST
   (e.g. a Formspree form URL: https://formspree.io/f/<id>). Without it, the
   form falls back to the visitor's mail app — and the UI says so honestly. */
const ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim() || "";
export const canSendDirect = ENDPOINT.length > 0;

export type SendResult =
  | { ok: true; via: "api" | "choose"; requestId: string }
  | { ok: false; reason: "rate_limited" | "network" | "server"; requestId: string };

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

/**
 * Sends via API if configured. Without an API, returns `choose` so the UI lets the
 * visitor pick Gmail / Outlook / mail app / WhatsApp (mailto alone often does nothing on desktop).
 * One idempotency key per submission.
 */
export async function sendMessage(m: Message, idempotencyKey: string): Promise<SendResult> {
  const requestId = uid();
  if (!canSendDirect) return { ok: true, via: "choose", requestId };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "Idempotency-Key": idempotencyKey,
        "X-Request-Id": requestId,
      },
      body: JSON.stringify({ name: m.name, email: m.email, topic: m.topic, message: m.body, _subject: `[Portfolio] ${m.topic} — ${m.name}` }),
    });
    if (res.status === 429) return { ok: false, reason: "rate_limited", requestId };
    if (!res.ok) return { ok: false, reason: "server", requestId };
    return { ok: true, via: "api", requestId };
  } catch {
    return { ok: false, reason: "network", requestId };
  } finally {
    clearTimeout(timer);
  }
}

export const newKey = uid;

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function downloadVCard() {
  const v = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${profile.name}`,
    `TITLE:${profile.role}`,
    `EMAIL;TYPE=INTERNET:${profile.email}`,
    `TEL;TYPE=CELL:${profile.phone}`,
    `ADR;TYPE=HOME:;;;${profile.location};;;India`,
    `URL:${links.linkedin()}`,
    "END:VCARD",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([v], { type: "text/vcard" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: "Abin-Mathew.vcf" });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function localTime(tz = profile.timezone) {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date());
}
