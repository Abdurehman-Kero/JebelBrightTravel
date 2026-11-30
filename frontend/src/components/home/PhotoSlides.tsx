import Image, { type StaticImageData } from "next/image";
import { Accent } from "@/components/ui/Accent";

/** Seconds each photo takes to pass: slow and calm. */
const SECONDS_PER_PHOTO = 6;

export type SlidePhoto = {
  src: StaticImageData;
  /** What a screen reader says about the photo (the repeated copy is hidden from them). */
  alt: string;
  /** For a photo that is not 3:4: which part to keep (CSS object-position), so the faces stay in view. */
  position?: string;
};

type Props = {
  id: string;
  /** The section's background; neighbours alternate so two sections never run together. */
  tone?: "white" | "surface";
  photos: SlidePhoto[];
  eyebrow: string;
  /** May contain *accent* markers for the two-tone brand heading. */
  title: string;
  text: string;
};

/**
 * Photos that glide sideways on their own, with a short line under them (the office and the team on the About page and the home page).
 * Every card is a 3:4 portrait. Like the announcements strip, all motion is CSS (no scroll or timer code): the row stops while the
 * pointer rests on it, and for visitors who prefer reduced motion it becomes an ordinary swipeable row. The repeated copy that makes
 * the loop seamless is hidden from screen readers and the keyboard, and the photos load lazily as they come near the screen.
 */
export function PhotoSlides({ id, tone = "white", photos, eyebrow, title, text }: Props) {
  const seconds = photos.length * SECONDS_PER_PHOTO;

  const list = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} inert={hidden || undefined} className={`flex shrink-0 gap-3 pe-3 sm:gap-4 sm:pe-4 ${hidden ? "motion-reduce:hidden" : ""}`}>
      {photos.map((photo, i) => (
        <li key={i} className="shrink-0">
          <div className="relative aspect-[3/4] h-[17rem] overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-line sm:h-[22rem] lg:h-[26rem]">
            <Image
              src={photo.src}
              alt={hidden ? "" : photo.alt}
              fill
              sizes="(min-width: 1024px) 312px, (min-width: 640px) 264px, 204px"
              className="object-cover"
              style={photo.position ? { objectPosition: photo.position } : undefined}
            />
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`cv-auto py-10 sm:py-20 ${tone === "surface" ? "bg-surface" : "bg-white"}`}>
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
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-700 sm:text-sm">{eyebrow}</p>
        <h2 id={`${id}-title`} className="mt-1.5 text-xl font-bold leading-tight tracking-tight text-navy sm:mt-2 sm:text-3xl">
          <Accent text={title} className="text-sky-600" />
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-[0.9rem] leading-relaxed text-ink-muted sm:mt-3 sm:text-base">{text}</p>
      </div>
    </section>
  );
}
