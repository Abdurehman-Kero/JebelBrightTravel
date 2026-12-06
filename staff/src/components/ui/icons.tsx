import type { SVGProps } from "react";

/** The WhatsApp mark as a line icon (Lucide has no brand icons): a speech bubble with a handset. */
export function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d="m3 21 1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

// A line icon in the style of Lucide (which has no Kaaba), used for Umrah. The same one as on the website.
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
