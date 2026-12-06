import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { formatNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/config";

const sizes = { sm: "size-7 text-[0.65rem]", md: "size-9 text-xs", lg: "size-11 text-sm", xl: "size-12 text-base sm:size-14 sm:text-lg" } as const;

/** A round badge with initials (staff and customers). `onDark` is for the navy sidebar, `solid` is the filled blue one of the Settings list. */
export function Avatar({ initials, size = "md", onDark = false, solid = false }: { initials: string; size?: keyof typeof sizes; onDark?: boolean; solid?: boolean }) {
  const look = onDark ? "bg-white/15 text-white" : solid ? "bg-royal-badge text-white" : "bg-navy/10 text-navy";
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-bold ${sizes[size]} ${look}`}>
      {initials}
    </span>
  );
}

/** An amount in birr, for example "185,000 ETB". The number stays left-to-right inside Arabic text. */
export function Money({ amount, locale, className = "" }: { amount: number; locale: Locale; className?: string }) {
  return (
    <bdi dir="ltr" className={`whitespace-nowrap ${className}`}>
      {formatNumber(amount, locale)} ETB
    </bdi>
  );
}

/** The title block at the top of every screen. */
export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-ink-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

/** White card used for every panel. */
export function Card({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return <section id={id} className={`rounded-2xl bg-white shadow-card ring-1 ring-line ${className}`}>{children}</section>;
}

const statusTones = { ok: "text-success", warn: "text-warning", bad: "text-danger", info: "text-sky-700", muted: "text-ink-muted" } as const;

/** A short status with an icon and a word, coloured by meaning: for table cells and lists. */
export function StatusText({ tone, Icon, children }: { tone: keyof typeof statusTones; Icon: LucideIcon; children: ReactNode }) {
  return (
    <span className={`inline-flex items-start gap-1.5 text-sm font-medium ${statusTones[tone]}`}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}
