import Image, { type StaticImageData } from "next/image";
import { BedDouble, MapPin } from "lucide-react";
import hotelsMakkah from "@/assets/hero/hotels-makkah.jpg";
import visaMadinah from "@/assets/hero/visa-madinah.jpg";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { SectionHeading } from "@/components/ui/SectionHeading";

type U = Dictionary["umrah"];

/**
 * A full-width photo between two chapters of the page, with one short line on it: the page breathes, and the visitor sees
 * the place the next chapter is about. The photo is decorative (the line carries the meaning), so its alt text is empty.
 */
export function PhotoBand({ image, position, eyebrow, text }: { image: StaticImageData; position: string; eyebrow: string; text: string }) {
  return (
    <figure className="cv-auto relative isolate m-0 h-[clamp(17rem,46vw,34rem)] overflow-hidden bg-navy-950">
      <Image src={image} alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: position }} />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(0deg,rgb(16_26_58/0.88)_0%,rgb(16_26_58/0.35)_45%,rgb(16_26_58/0.05)_75%)]" />
      <figcaption className="page-container absolute inset-x-0 bottom-0 pb-8 text-white sm:pb-12">
        <span className="caps flex items-center gap-3 text-xs font-semibold text-sky-300 sm:text-sm">
          <span aria-hidden="true" className="h-1 w-8 rounded-full bg-sky" />
          {eyebrow}
        </span>
        <span className="mt-3 block max-w-2xl text-xl font-semibold leading-snug [text-shadow:0_2px_16px_rgb(10_16_38/0.55)] sm:text-3xl">{text}</span>
      </figcaption>
    </figure>
  );
}

/**
 * Makkah and Madinah, one large photo and one text column each (the photo moves to the other side for Madinah on wide
 * screens): what the days there are for, where the hotel is, and the ziyarah places.
 */
export function HolyCities({ t }: { t: U["cities"] }) {
  const cities = [
    { key: "makkah", image: hotelsMakkah, position: "50% 18%", ...t.makkah },
    { key: "madinah", image: visaMadinah, position: "55% 40%", ...t.madinah },
  ];
  return (
    <section id="cities" aria-labelledby="cities-title" className="cv-auto scroll-mt-24 py-14 sm:py-20">
      <div className="page-container">
        <SectionHeading id="cities-title" title={t.title} subtitle={t.subtitle} />
        <div className="mt-10 grid gap-12 sm:mt-14 lg:gap-16">
          {cities.map((c, i) => (
            <article key={c.key} aria-labelledby={`city-${c.key}`} className="grid items-center gap-6 lg:grid-cols-2 lg:gap-14">
              <div className={`relative aspect-[4/3] overflow-hidden rounded-3xl bg-surface shadow-card lg:aspect-[5/4] ${i % 2 === 1 ? "lg:order-2" : ""}`}>
                <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" style={{ objectPosition: c.position }} />
                <span className="absolute start-4 top-4 rounded-full bg-navy-950/70 px-3.5 py-1.5 text-sm font-semibold text-white ring-1 ring-white/20">{c.name}</span>
              </div>
              <div>
                <p className="caps flex items-center gap-3 text-xs font-semibold text-sky-700 sm:text-sm">
                  <span aria-hidden="true" className="h-1 w-8 rounded-full bg-sky" />
                  {c.name}
                </p>
                <h3 id={`city-${c.key}`} className="mt-3 text-2xl font-bold leading-tight tracking-tight text-navy sm:text-[2rem]">
                  {c.title}
                </h3>
                <p className="mt-3 text-lg text-ink-muted">{c.text}</p>
                <p className="mt-6 flex items-start gap-3 rounded-2xl bg-sky-50 p-4 text-navy ring-1 ring-sky-100">
                  <BedDouble className="mt-0.5 size-5 shrink-0 text-sky-700" aria-hidden="true" />
                  <span>
                    <span className="block font-semibold">{t.stayLabel}</span>
                    <span className="text-ink-muted">{c.stay}</span>
                  </span>
                </p>
                <p className="mt-6 text-sm font-semibold text-navy">{t.visitsLabel}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {c.visits.map((place) => (
                    <li key={place} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm text-navy shadow-card ring-1 ring-line">
                      <MapPin className="size-4 shrink-0 text-sky-700" aria-hidden="true" />
                      {place}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
