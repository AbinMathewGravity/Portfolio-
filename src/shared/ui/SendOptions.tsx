import { links } from "@/shared/lib/contact";
import { copyText } from "@/shared/lib/contact";
import { cn } from "@/shared/lib/cn";
import { Icon, type IconName } from "./Icon";
import { useToast } from "./Toast";
import { HOVER_FILL } from "./fx";

type Opt = { label: string; hint: string; icon: IconName; href?: string; external?: boolean; onClick?: () => void };

/**
 * Ways to deliver a message without a backend. Every option visibly does something:
 * web composers open a new tab, copy shows a toast.
 */
export function SendOptions({ subject, body, copyValue, whatsappText, className }: {
  subject: string; body: string; copyValue: string; whatsappText: string; className?: string;
}) {
  const toast = useToast();
  const opts: Opt[] = [
    { label: "Gmail", hint: "new tab", icon: "mail", href: links.gmail(subject, body), external: true },
    { label: "Outlook", hint: "new tab", icon: "mail", href: links.outlook(subject, body), external: true },
    { label: "WhatsApp", hint: "chat with me", icon: "whatsapp", href: links.whatsapp(whatsappText), external: true },
    { label: "Mail app", hint: "default app", icon: "mail", href: links.mail(subject, body) },
    { label: "Copy", hint: "paste it anywhere", icon: "copy", onClick: async () => toast((await copyText(copyValue)) ? "Copied ✓" : "Copy blocked — select it manually") },
  ];
  return (
    <div className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3", className)}>
      {opts.map((o) => {
        const inner = (
          <>
            <span className="text-primary"><Icon name={o.icon} size={16} /></span>
            <span className="min-w-0">
              <span className="block text-sm font-medium">{o.label}</span>
              <span className="block truncate font-mono text-[10px] text-mute">{o.hint}</span>
            </span>
          </>
        );
        const cls = `${HOVER_FILL} flex items-center gap-2.5 rounded-lg border border-line bg-void-2 px-3 py-2 text-left`;
        return o.href ? (
          <a key={o.label} href={o.href} {...(o.external ? { target: "_blank", rel: "noreferrer" } : {})} className={cls}>{inner}</a>
        ) : (
          <button key={o.label} type="button" onClick={o.onClick} className={cls}>{inner}</button>
        );
      })}
    </div>
  );
}
