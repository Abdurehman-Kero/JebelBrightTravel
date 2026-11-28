"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Headset, PlayCircle } from "lucide-react";
import { flipRtl } from "@/components/ui/styles";
import { HeroProgress } from "./HeroProgress";
import { HeroSearch } from "./HeroSearch";
import { useReducedMotion, useSaveData } from "./motion-prefs";

export type SlideView = {
  id: string;
  image: StaticImageData;
  position: string;
  href: string;
  service: string;
  label: string;
  word: string;
  caption: string;
  example: string;
};

type Labels = {
  eyebrow: string;
  titleBefore: string;
  titleAfter: string;
  service: string;
  details: string;
  getPrice: string;
  hint: string;
  watch: string;
  popularLabel: string;
  showSlide: string;
};

type Props = {
  slides: SlideView[];
  labels: Labels;
  options: { value: string; label: string }[];
  chips: { href: string; label: string }[];
  requestAction: string;
  slideMs: number;
};

/** A soft shadow that keeps white text readable on any part of a photo. */
const shade = "[text-shadow:0_2px_16px_rgb(10_16_38/0.55)]";
/** Small spaced capitals for the eyebrow, trust line and labels (the `caps` utility in globals.css). */
const caps = "caps text-xs font-semibold sm:text-sm";

/*
 * Hero type system (Poppins; only weights 400, 600 and 700 are loaded, so every weight here is a real one):
 *   headline 600 white, the changing word 600 brand sky, with a thin sky underline (it eases open under the new word);
 *   subtitle 400 white/90 (the contrast with the bold headline is the point);
 *   eyebrow and trust line 600, small spaced capitals.
 * Motion: gentle and short, opacity and transform only (see globals.css): a soft fade with a tiny drift, an
 * underline that eases open, a slow photo crossfade. Nothing bounces, glows or moves far.
 */

/**
 * The hero: one slide per main service, photographed in Makkah and Madinah, with the text placed directly
 * on the photo. Timing comes from the CSS progress animation itself (onAnimationEnd), so pausing freezes the
 * bar and the slideshow in exactly the same place, and no JavaScript timer runs. Rotation stops for reduced
 * motion, data saver, a hidden tab, when the hero is off screen, and while the visitor is using the search bar.
 */
export function HeroSlideshow({ slides, labels, options, chips, requestAction, slideMs }: Props) {
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [changed, setChanged] = useState(false);
  // True while focus is inside the search bar, so the page never changes under someone who is typing.
  const [typing, setTyping] = useState(false);
  const [visible, setVisible] = useState(true);
  const [warm, setWarm] = useState(false);
  const [service, setService] = useState<string | null>(null);
  const [details, setDetails] = useState("");
  const reduceMotion = useReducedMotion();
  const saveData = useSaveData();
  const sectionRef = useRef<HTMLElement>(null);
  const fadeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const auto = !reduceMotion && !saveData;
  const running = auto && !typing && visible;
  const slide = slides[index];
  const next = (index + 1) % slides.length;

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(node);
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    // Load the next photo only once the page is idle, so it never competes with the first one.
    const warmTimer = setTimeout(() => setWarm(true), 1800);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      clearTimeout(warmTimer);
      clearTimeout(fadeTimer.current);
    };
  }, []);

  const go = (target: number) => {
    if (target === index) return;
    setPrev(index);
    setIndex(target);
    setChanged(true);
    clearTimeout(fadeTimer.current);
    fadeTimer.current = setTimeout(() => setPrev(null), 1500);
  };

  const mounted = [...new Set([index, ...(prev !== null ? [prev] : []), ...(warm && auto ? [next] : [])])];
  const playState = { animationPlayState: running ? "running" : "paused" } as const;
  // Each slide's word and caption: the current one fades in, the previous one fades out, the rest stay
  // invisible but keep their space, so the text never changes height and nothing below it moves.
  const role = (i: number) => (i === index ? "in" : i === prev ? "out" : "idle");
  const fade = (i: number, inClass: string) =>
    role(i) === "out" ? "animate-word-out" : role(i) === "in" ? (changed ? inClass : "") : "invisible";

  const progress = () => (
    <HeroProgress
      slides={slides}
      index={index}
      auto={auto}
      running={running}
      slideMs={slideMs}
      labels={labels}
      onSelect={go}
      onEnd={() => go(next)}
    />
  );

  return (
    <section ref={sectionRef} aria-labelledby="hero-title" aria-roledescription="carousel" className="hero-top relative isolate overflow-hidden bg-navy-950 text-white">
      {/* The photos fill the whole hero on every screen and crossfade slowly, text included, so the hero
          changes as one picture: no panel, no edge, no seam. */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {mounted.map((i) => {
          const s = slides[i];
          const active = i === index;
          return (
            <div key={s.id} className={`absolute inset-0 transition-opacity duration-[1400ms] ease-in-out ${active ? "opacity-100" : "opacity-0"}`}>
              <div className={`absolute inset-0 ${auto && (active || i === prev) ? "animate-hero-zoom" : ""}`} style={playState}>
                <Image
                  src={s.image}
                  alt=""
                  fill
                  sizes="100vw"
                  placeholder={i === 0 ? "blur" : "empty"}
                  loading="eager"
                  fetchPriority={i === 0 ? "high" : "low"}
                  className="object-cover"
                  style={{ objectPosition: s.position }}
                />
              </div>
            </div>
          );
        })}
        {/* Phones and tablets: the text covers the whole photo, so a light shade runs top to bottom. */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(16_26_58/0.5)_0%,rgb(16_26_58/0.38)_32%,rgb(16_26_58/0.6)_62%,rgb(16_26_58/0.88)_100%)] lg:hidden" />
        {/* Wide screens: shade behind the text and, lightly, behind the service list; the middle stays bright. */}
        <div className={`absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(16_26_58/0.8)_0%,rgb(16_26_58/0.55)_30%,rgb(16_26_58/0.12)_58%,rgb(16_26_58/0)_74%,rgb(16_26_58/0.38)_100%)] lg:block ${flipRtl}`} />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-navy-950/75 to-transparent" />
        {/* A soft dark strip behind the see-through header, so its white text stays readable on bright photos. */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-navy-950/70 to-transparent" />
      </div>

      {/* Below lg the action bar and the language pill float over the bottom of the screen: the bottom padding
          keeps the content centred in the part of the screen above them. */}
      <div className="hero-inner page-container relative flex min-h-[calc(100svh-var(--header-h))] flex-col justify-center pb-[calc(var(--action-bar-h)+4rem)] pt-6 sm:pt-12 lg:min-h-[min(calc(100svh-var(--header-h)),56rem)] lg:pb-24 lg:pt-14">
        {/* Phones and tablets: story-style progress at the top, clear of the floating buttons at the bottom. */}
        <div className="mb-6 sm:mb-8 lg:hidden">{progress()}</div>

        {/* Text on the start side, on the same left edge as the logo and the search bar. */}
        <div className="max-w-2xl">
          <p className={`${caps} inline-flex items-center gap-2.5 rounded-full font-medium bg-navy-950/40 px-4 py-2 text-white ring-1 ring-white/25`}>
              <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-sky shadow-[0_0_0_4px_rgb(22_170_218/0.28)]" />
              {labels.eyebrow}
            </p>

          <h1 id="hero-title" className={`mt-6 text-[clamp(2.35rem,10vw,4.6rem)] font-semibold leading-[1.1] tracking-[-0.02em] sm:mt-7 ${shade}`}>
            {labels.titleBefore && <>{labels.titleBefore} </>}
            <span className="inline-grid align-top">
              {slides.map((s, i) => (
                <span
                  key={`word-${role(i)}-${i}`}
                  aria-hidden={role(i) === "in" ? undefined : "true"}
                  className={`relative justify-self-start pb-2.5 text-sky-300 [grid-area:1/1] ${fade(i, "animate-word-in")}`}
                >
                  {s.word}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-[2px] origin-left rounded-full bg-sky-300/80 rtl:origin-right ${role(i) === "in" && changed ? "animate-underline" : ""}`}
                  />
                </span>
              ))}
            </span>
            {labels.titleAfter && <span className="block">{labels.titleAfter}</span>}
          </h1>

          <p className={`mt-5 grid max-w-xl text-lg font-normal leading-relaxed text-white/90 sm:mt-6 sm:text-xl lg:text-[1.5rem] lg:leading-[1.55] ${shade}`}>
            {slides.map((s, i) => (
              <span key={`cap-${role(i)}-${i}`} aria-hidden={role(i) === "in" ? undefined : "true"} className={`[grid-area:1/1] ${fade(i, "animate-fade-up")}`}>
                {s.caption}
              </span>
            ))}
          </p>

          <p className={`${caps} mt-7 flex flex-wrap font-medium items-center gap-x-7 gap-y-2.5 text-white/85 sm:mt-9 ${shade}`}>
            <span className="inline-flex items-center gap-2">
              <Headset className="size-4 shrink-0 text-sky" aria-hidden="true" />
              {labels.hint}
            </span>
            <a href="#videos" className="inline-flex items-center gap-2 text-white hover:text-sky">
              <PlayCircle className="size-4 shrink-0 text-sky" aria-hidden="true" />
              {labels.watch}
            </a>
          </p>
        </div>

        {/* The request bar spans the full width, with the popular shortcuts below it. The slideshow waits while
            someone is using it (focus bubbles up to this wrapper). */}
        <div onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} className="mt-7 sm:mt-10">
        <HeroSearch
          action={requestAction}
          options={options}
          service={service ?? slide.service}
          onService={setService}
          details={details}
          onDetails={setDetails}
          examples={slides.map((s) => s.example)}
          index={index}
          prev={prev}
          changed={changed}
          labels={{ service: labels.service, details: labels.details, submit: labels.getPrice }}
        />
        </div>

        {/* Popular shortcuts on the start side; on wide screens the slide timer sits on the end side, level
            with them. Phones skip the shortcuts (the service picker above and the services grid cover them). */}
        <div className="mt-7 hidden items-end justify-between gap-10 sm:flex">
          <div>
            <p className={`${caps} font-medium text-white/70 ${shade}`}>{labels.popularLabel}</p>
            <ul className="mt-3 flex flex-wrap gap-2.5">
              {chips.map((c) => (
                <li key={c.href + c.label}>
                  <Link
                    href={c.href}
                    className="inline-flex min-h-10 items-center rounded-full bg-navy-950/35 px-4 text-sm font-medium text-white ring-1 ring-white/25 transition-colors hover:bg-navy-950/55 hover:ring-sky"
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="hidden w-80 shrink-0 lg:block">{progress()}</div>
        </div>
      </div>
    </section>
  );
}
