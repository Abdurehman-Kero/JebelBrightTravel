// Marks preview content that will be replaced by the agency's real content (docs/plan/06-roadmap.md, M3).
export function SampleBadge({ label, tone = "light" }: { label: string; tone?: "light" | "dark" }) {
  const colors =
    tone === "dark"
      ? "border-white/50 bg-navy-950/60 text-white"
      : "border-ink-muted/50 bg-white/90 text-ink-muted";
  return (
    <span className={`inline-flex items-center rounded-md border border-dashed px-1.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wide ${colors}`}>
      {label}
    </span>
  );
}
