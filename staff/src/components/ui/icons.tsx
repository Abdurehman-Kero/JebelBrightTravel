import type { SVGProps } from "react";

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
