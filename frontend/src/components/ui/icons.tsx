import type { SVGProps } from "react";
import type { SimpleIcon } from "simple-icons";

// Line icon in the same style as Lucide (which has no Kaaba). Used for Umrah.
export function KaabaIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="M12 3 4 6v12l8 3 8-3V6z" />
      <path d="m4 6 8 3 8-3" />
      <path d="M12 9v12" />
      <path d="m4 10.5 8 3 8-3" />
    </svg>
  );
}

/** Brand marks (Telegram, WhatsApp, ...) from Simple Icons, rendered on the server as inline SVG. */
export function BrandIcon({ icon, className }: { icon: SimpleIcon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d={icon.path} />
    </svg>
  );
}
