import Image from "next/image";
import { Mountain } from "lucide-react";
import { pickText, type Tour } from "@/lib/content";
import type { Locale } from "@/i18n/config";

/**
 * The tour's photo, filling a sized box. A tour without a photo of its own place gets a plain navy card saying so, never a
 * picture of somewhere else.
 */
export function TourImage({ tour, locale, noPhoto, sizes, eager = false }: { tour: Tour; locale: Locale; noPhoto: string; sizes: string; eager?: boolean }) {
  const alt = [pickText(tour.title, locale), pickText(tour.location, locale)].filter(Boolean).join(", ");
  if (!tour.image) {
    return (
      <div role="img" aria-label={`${alt}. ${noPhoto}`} className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-navy px-3 text-center">
        <Mountain className="size-8 text-sky" strokeWidth={1.5} aria-hidden="true" />
        <span aria-hidden="true" className="text-[0.6875rem] font-medium leading-snug text-white/75 sm:text-sm">
          {noPhoto}
        </span>
      </div>
    );
  }
  return (
    <Image
      src={tour.image}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      className="object-cover"
      style={{ objectPosition: tour.position }}
    />
  );
}
