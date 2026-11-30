import type { Locale } from "@/i18n/config";
import { formatSantim } from "./format";

/** An amount kept in santim, shown in birr: "185,000 ETB". The number stays left-to-right inside Arabic text. */
export function Birr({ santim, locale, className = "" }: { santim: number | null; locale: Locale; className?: string }) {
  if (santim === null) return <span className={className}>-</span>;
  return (
    <bdi dir="ltr" className={`whitespace-nowrap ${className}`}>
      {formatSantim(santim, locale)} ETB
    </bdi>
  );
}
