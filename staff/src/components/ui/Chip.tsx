import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type Tone = "neutral" | "info" | "success" | "warning" | "danger";

const tones: Record<Tone, string> = {
  neutral: "bg-surface text-ink-muted ring-line",
  info: "bg-sky-50 text-sky-700 ring-sky-100",
  success: "bg-success-50 text-success ring-success/20",
  warning: "bg-warning-50 text-warning ring-warning/25",
  danger: "bg-danger-50 text-danger ring-danger/25",
};

/** A small status label. Colour is never the only signal: there is always a word, and usually an icon. */
export function Chip({ tone = "neutral", Icon, children, className = "" }: { tone?: Tone; Icon?: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tones[tone]} ${className}`}>
      {Icon && <Icon className="size-3.5 shrink-0" aria-hidden="true" />}
      {children}
    </span>
  );
}
