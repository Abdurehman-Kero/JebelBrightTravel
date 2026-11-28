import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { galleryPhotos, type GalleryCategory } from "@/content/gallery";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { SampleBadge } from "@/components/ui/SampleBadge";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { btn, flipRtl } from "@/components/ui/styles";

/**
 * A short row of gallery photos with a link to the whole gallery (home page, and the Umrah, Hajj and Tours pages).
 * Pass the categories that fit the page; other photos fill the row when there are not enough. Server component: plain links.
 */
export function GalleryStrip({ t, common, locale, prefer = [], tone = "white" }: { t: Dictionary["galleryPage"]; common: Dictionary["common"]; locale: Locale; prefer?: GalleryCategory[]; tone?: "white" | "surface" }) {
  const ranked = [...galleryPhotos].sort((a, b) => Number(prefer.includes(b.category)) - Number(prefer.includes(a.category)));
  const photos = ranked.slice(0, 6);
  const p = t.preview;
  return (
    <section aria-labelledby="gallery-strip-title" className={`cv-auto py-14 sm:py-20 ${tone === "surface" ? "bg-surface" : ""}`}>
      <div className="page-container">
        <SectionHeading
          id="gallery-strip-title"
          eyebrow={p.eyebrow}
          title={p.title}
          subtitle={p.subtitle}
          aside={
            <Link href={`/${locale}/gallery`} className={btn("outline")}>
              {p.cta}
              <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
            </Link>
          }
        />
        <ul className="mt-10 grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
          {photos.map((photo, i) => (
            <li key={photo.id} className={i === 0 ? "col-span-2 row-span-2 lg:col-span-2" : ""}>
              <Link href={`/${locale}/gallery#photos`} className="group relative block h-full overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-line">
                <Image
                  src={photo.image}
                  alt={t.items[photo.id]}
                  fill
                  sizes={i === 0 ? "(min-width: 1024px) 33vw, 100vw" : "(min-width: 1024px) 17vw, (min-width: 768px) 33vw, 50vw"}
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  style={{ objectPosition: photo.position }}
                />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
          <SampleBadge label={common.sample} />
          {t.sampleNote}
        </p>
      </div>
    </section>
  );
}
