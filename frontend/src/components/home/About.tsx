import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import flag from "@/assets/about/flag-chair.jpg";
import pilgrim from "@/assets/campaign/pilgrim.jpg";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { Accent } from "@/components/ui/Accent";
import { btn, flipRtl } from "@/components/ui/styles";

/**
 * About Jebel Bright (owner request): the story on a light panel, in the same clean style as the sections around
 * it (pill label, navy heading, grey text, navy button). On the end side two of the owner's own pictures: the
 * agency's flag and mug at the Prophet's Mosque in Madinah, with a sky outline offset behind it, and the pilgrim
 * from the ticket-office campaign in the poster's arch, overlapping it. The facts come from the brochure
 * (docs/plan/01-business.md); the text is shown in the visitor's language.
 */
export function About({ t, pilgrimAlt, locale }: { t: Dictionary["about"]; pilgrimAlt: string; locale: Locale }) {
  return (
    <section id="about" aria-labelledby="about-title" className="cv-auto py-16 sm:py-24">
      <div className="page-container">
        <div className="relative grid overflow-hidden rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-12 md:grid-cols-[1fr_20rem] md:items-center md:gap-12 lg:grid-cols-[1fr_26rem]">
          <div aria-hidden="true" className="dots-ink absolute inset-0 opacity-70" />
          {/* The letterhead's angular shapes, softly tinted, behind the pictures. */}
          <div aria-hidden="true" className={`absolute inset-y-0 end-0 hidden w-[40%] md:block ${flipRtl}`}>
            <div className="absolute inset-0 bg-sky/20 [clip-path:polygon(45%_0,100%_0,100%_100%,10%_100%)]" />
            <div className="absolute inset-0 bg-sky/30 [clip-path:polygon(72%_0,100%_0,100%_100%,48%_100%)]" />
          </div>

          <div className="relative max-w-xl">
            <p className="caps w-fit rounded-full bg-sky-50 px-4 py-1.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-100 sm:text-sm">{t.eyebrow}</p>
            <h2 id="about-title" className="mt-5 text-3xl font-bold leading-tight tracking-tight text-navy sm:text-[2.6rem]">
              <Accent text={t.title} className="text-sky-600" />
            </h2>
            <p className="mt-4 text-lg text-ink-muted">{t.text}</p>
            <p className="mt-4 border-s-2 border-sky ps-4 text-lg text-navy">{t.mission}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link href={`/${locale}/about`} className={`${btn("primary", "lg")} whitespace-nowrap rounded-full`}>
                {t.cta}
                <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />
              </Link>
              <a href="#contact" className={`${btn("outline", "lg")} whitespace-nowrap rounded-full`}>
                {t.visit}
              </a>
            </div>
          </div>

          <AboutPictures flagAlt={t.flagAlt} pilgrimAlt={pilgrimAlt} />
        </div>
      </div>
    </section>
  );
}

/**
 * Two of the owner's pictures: the flag photo, and the pilgrim in an arch overlapping its lower corner.
 * `tone` is the colour of the background behind them (the arch's ring blends into it).
 */
export function AboutPictures({ flagAlt, pilgrimAlt, tone = "surface" }: { flagAlt: string; pilgrimAlt: string; tone?: "surface" | "white" }) {
  return (
    <div className="relative mx-auto mt-12 w-full max-w-xs pb-4 ps-12 md:mt-0 md:max-w-none">
      <div className="relative">
        <div aria-hidden="true" className="absolute -bottom-3 -end-3 size-full rounded-3xl border-2 border-sky/60" />
        <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-navy-900 shadow-[0_24px_44px_-24px_rgb(16_26_58/0.55)] ring-1 ring-navy/10">
          <Image src={flag} alt={flagAlt} sizes="(min-width: 1024px) 340px, (min-width: 768px) 250px, 270px" className="size-full object-cover" />
        </div>
      </div>
      <div className="absolute -bottom-1 start-0 w-[42%]">
        <div aria-hidden="true" className="absolute -end-2 -top-2 h-full w-full rounded-t-full border-2 border-sky/60" />
        <div className={`relative aspect-[3/4] overflow-hidden rounded-t-full bg-navy-900 shadow-pop ring-8 ${tone === "white" ? "ring-white" : "ring-surface"}`}>
          <Image src={pilgrim} alt={pilgrimAlt} sizes="(min-width: 1024px) 140px, 110px" className="size-full object-cover object-top" />
        </div>
      </div>
    </div>
  );
}
