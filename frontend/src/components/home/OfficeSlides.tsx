import Image from "next/image";
import deskPhoto from "@/assets/office/reception-desk.jpg";
import teamThree from "@/assets/office/team-three.jpg";
import teamTwo from "@/assets/office/team-two.jpg";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { Accent } from "@/components/ui/Accent";

/** Seconds each photo takes to pass: slow and calm. */
const SECONDS_PER_PHOTO = 6;
/** Each copy of the row holds at least this many photos, so it is wider than any screen and the loop has no gap. */
const MIN_PER_COPY = 6;

const photos = [deskPhoto, teamThree, teamTwo];

/**
 * The Addis Ababa office: three photos that glide sideways on their own, with a short line under them (the owner's photos,
 * saved in `src/assets/office`, so the site never depends on another website). Like the announcements strip, all motion is CSS
 * (no scroll or timer code): the row stops while the pointer rests on it, and for visitors who prefer reduced motion it becomes an
 * ordinary swipeable row. The repeated copy is hidden from screen readers and the keyboard.
 */
export function OfficeSlides({ t }: { t: Dictionary["office"] }) {
  const copy = Array.from({ length: Math.ceil(MIN_PER_COPY / photos.length) }, () => photos).flat();
  const seconds = copy.length * SECONDS_PER_PHOTO;

  const list = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} inert={hidden || undefined} className={`flex shrink-0 gap-3 pe-3 sm:gap-4 sm:pe-4 ${hidden ? "motion-reduce:hidden" : ""}`}>
      {copy.map((photo, i) => (
        <li key={i} className="shrink-0">
          <div className="relative aspect-[3/4] h-[17rem] overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-line sm:h-[22rem] lg:h-[26rem]">
            <Image src={photo} alt={hidden ? "" : t.alts[i % photos.length]} fill sizes="(min-width: 1024px) 312px, (min-width: 640px) 264px, 204px" className="object-cover" />
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <section id="office" aria-labelledby="office-title" className="cv-auto bg-white py-10 sm:py-20">
      <div className="overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]">
        <div
          style={{ animationDuration: `${seconds}s` }}
          className="flex w-max animate-marquee will-change-transform hover:[animation-play-state:paused] motion-reduce:animate-none rtl:[--marquee-end:50%]"
        >
          {list(false)}
          {list(true)}
        </div>
      </div>

      <div className="page-container mt-5 text-center sm:mt-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 sm:text-sm">{t.eyebrow}</p>
        <h2 id="office-title" className="mt-1.5 text-xl font-bold leading-tight tracking-tight text-navy sm:mt-2 sm:text-3xl">
          <Accent text={t.title} className="text-sky-600" />
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-[0.9rem] leading-relaxed text-ink-muted sm:mt-3 sm:text-base">{t.text}</p>
      </div>
    </section>
  );
}
