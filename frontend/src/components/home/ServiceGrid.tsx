import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BedDouble, CarFront, Mountain, Plane, Stamp, Tent, MessageCircle, type LucideIcon } from "lucide-react";
import backdrop from "@/assets/hero/visa-madinah.jpg";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { KaabaIcon } from "@/components/ui/icons";
import { Accent } from "@/components/ui/Accent";
import { btn, flipRtl } from "@/components/ui/styles";

type Key = "umrah" | "hajj" | "flights" | "visas" | "hotels" | "transport" | "tours";

const services: { key: Key; path: string; Icon: LucideIcon | typeof KaabaIcon }[] = [
  { key: "umrah", path: "umrah", Icon: KaabaIcon },
  { key: "hajj", path: "hajj", Icon: Tent },
  { key: "flights", path: "flights", Icon: Plane },
  { key: "visas", path: "visas", Icon: Stamp },
  { key: "hotels", path: "hotels", Icon: BedDouble },
  { key: "transport", path: "hotels", Icon: CarFront }, // transport lives on the combined Hotels & transport page
  { key: "tours", path: "tours", Icon: Mountain },
];

// Full class names (Tailwind reads them as written): a service's panel shows when its radio is checked.
const shown: Record<Key, string> = {
  umrah: "group-has-[#svc-umrah:checked]/svc:visible group-has-[#svc-umrah:checked]/svc:opacity-100",
  hajj: "group-has-[#svc-hajj:checked]/svc:visible group-has-[#svc-hajj:checked]/svc:opacity-100",
  flights: "group-has-[#svc-flights:checked]/svc:visible group-has-[#svc-flights:checked]/svc:opacity-100",
  visas: "group-has-[#svc-visas:checked]/svc:visible group-has-[#svc-visas:checked]/svc:opacity-100",
  hotels: "group-has-[#svc-hotels:checked]/svc:visible group-has-[#svc-hotels:checked]/svc:opacity-100",
  transport: "group-has-[#svc-transport:checked]/svc:visible group-has-[#svc-transport:checked]/svc:opacity-100",
  tours: "group-has-[#svc-tours:checked]/svc:visible group-has-[#svc-tours:checked]/svc:opacity-100",
};

/**
 * "What do you need?": pick a service, then see its line and the next step. The selection is plain CSS
 * (radio buttons and :has), so the section adds no JavaScript and works from the keyboard (arrow keys).
 */
export function ServiceGrid({ t, common, locale }: { t: Dictionary["services"]; common: Dictionary["common"]; locale: Locale }) {
  return (
    <section id="services" aria-labelledby="services-title" className="cv-auto relative isolate overflow-hidden bg-surface pb-16 pt-16 sm:pb-24 sm:pt-24">
      {/* Background: mostly white, with the Prophet's Mosque showing only faintly through the lower part. The top is
          clean white (a straight edge after the hero, so the two sections do not look alike); the bottom ends
          exactly in the colour of the next section, so there is no edge there either. */}
      <Image src={backdrop} alt="" fill sizes="100vw" className="-z-20 object-cover object-[50%_28%]" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(255_255_255)_0%,rgb(255_255_255/0.96)_32%,rgb(255_255_255/0.78)_58%,rgb(244_246_250/0.93)_80%,rgb(244_246_250)_94%)]"
      />
      <div className="page-container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mx-auto w-fit rounded-full bg-sky-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-sky-700 ring-1 ring-sky-100 rtl:tracking-normal sm:text-sm">{t.eyebrow}</p>
          <h2 id="services-title" className="mt-5 text-3xl font-bold leading-tight tracking-tight text-navy sm:text-[2.6rem]">
            <Accent text={t.title} className="text-sky-600" />
          </h2>
          <p className="mt-3 text-lg text-ink-muted">{t.subtitle}</p>
        </div>

        <div className="group/svc mt-10 sm:mt-12">
          <ul role="radiogroup" aria-labelledby="services-title" className="flex flex-wrap justify-center gap-3">
            {services.map(({ key, Icon }, i) => (
              <li key={key} className={`${key === "umrah" ? "basis-full" : "basis-[calc(50%-0.375rem)]"} md:basis-[calc(25%-0.5625rem)] lg:basis-0 lg:flex-1`}>
                <label className="group/card relative flex h-full cursor-pointer flex-col items-center gap-2 rounded-2xl border border-line bg-white p-4 text-center shadow-card transition duration-200 hover:-translate-y-1 hover:border-sky hover:shadow-pop has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:shadow-pop has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sky-700 sm:p-5">
                  <input type="radio" name="service" id={`svc-${key}`} value={key} defaultChecked={i === 0} className="sr-only" />
                  <span className="grid size-12 place-items-center rounded-full bg-sky-50 text-sky-700 transition-colors group-has-[:checked]/card:bg-sky group-has-[:checked]/card:text-navy">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <span className="font-bold text-navy transition-colors group-has-[:checked]/card:text-white sm:text-lg">{t.items[key].title}</span>
                  <span className="hidden text-sm leading-snug text-ink-muted transition-colors group-has-[:checked]/card:text-on-navy sm:block">{t.items[key].text}</span>
                </label>
              </li>
            ))}
          </ul>

          {/* One panel per service in the same grid cell: the section keeps the height of the tallest one,
              so nothing below it moves when the choice changes. */}
          <div className="mx-auto mt-10 grid max-w-2xl text-center sm:mt-10">
            {services.map(({ key, path }) => (
              <div key={key} className={`invisible [grid-area:1/1] opacity-0 transition-opacity duration-300 ${shown[key]}`}>
                {/* Phones only: from sm up the same line already sits inside the selected card. */}
                <p className="text-xl font-semibold text-navy sm:hidden">{t.items[key].text}</p>
                <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                  <Link href={`/${locale}/request?service=${key}`} className={`${btn("primary", "lg")} rounded-full`}>
                    {common.getPrice}
                    <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />
                  </Link>
                  <Link href={`/${locale}/${path}`} className={`${btn("outline", "lg")} rounded-full`}>
                    {common.learnMore}
                    <ArrowRight className={`size-5 ${flipRtl}`} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        <a href="#contact" className="mx-auto mt-10 flex w-fit max-w-full items-center gap-3 rounded-full bg-surface py-2 pe-5 ps-2 text-start ring-1 ring-line transition-colors hover:ring-sky">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sky text-navy">
            <MessageCircle className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 text-sm sm:text-base">
            <span className="font-bold text-navy">{t.items.help.title}</span>{" "}
            <span className="text-ink-muted">{t.items.help.text}</span>
          </span>
        </a>
      </div>
    </section>
  );
}
