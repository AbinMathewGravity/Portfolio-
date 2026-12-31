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

/* ---------- real sending ----------
   Default: FormSubmit (free, no account, no backend) — messages land in profile.email.
   • First message ever sends YOU an "Activate form" email. Click it once; from then on
     every message goes straight to your inbox. That email also gives you a random
     alias — put it in VITE_CONTACT_ENDPOINT=https://formsubmit.co/ajax/<alias>
     so your address isn't visible in the site's code.
   • Any other JSON endpoint works too (e.g. Formspree: https://formspree.io/f/<id>). */
const ENDPOINT =
  (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim() ||
  `https://formsubmit.co/ajax/${encodeURIComponent(profile.email)}`;
const IS_FORMSUBMIT = ENDPOINT.includes("formsubmit.co");
export const canSendDirect = true;

export type SendFail = "rate_limited" | "network" | "server" | "needs_activation";
export type SendResult = { ok: true; requestId: string } | { ok: false; reason: SendFail; requestId: string };

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

/** POST the message. One idempotency key per message (reused on retry). 10s timeout. */
export async function sendMessage(m: Message, idempotencyKey: string): Promise<SendResult> {
  const requestId = uid();
  const { subject } = mailParts(m);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      signal: ctrl.signal,
      // FormSubmit only allows simple headers; other endpoints get the trace headers too.
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(IS_FORMSUBMIT ? {} : { "Idempotency-Key": idempotencyKey, "X-Request-Id": requestId }),
      },
      body: JSON.stringify({
        name: m.name,
        email: m.email, // FormSubmit uses this as Reply-To
        topic: m.topic,
        message: m.body,
        _subject: subject,
        _replyto: m.email,
        _template: "table",
        _captcha: "false",
        _requestId: requestId,
        _idempotencyKey: idempotencyKey,
      }),
    });
    if (res.status === 429) return { ok: false, reason: "rate_limited", requestId };
    const data = (await res.json().catch(() => ({}))) as { success?: boolean | string; ok?: boolean; message?: string };
    if (/activat/i.test(data.message ?? "")) return { ok: false, reason: "needs_activation", requestId };
    const good = res.ok && (data.success === undefined ? data.ok !== false : String(data.success) === "true");
    return good ? { ok: true, requestId } : { ok: false, reason: "server", requestId };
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
