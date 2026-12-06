import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import flights from "@/assets/hero/flights-madinah.jpg";
import hajj from "@/assets/hero/hajj-haram.jpg";
import hotels from "@/assets/hero/hotels-makkah.jpg";
import umrah from "@/assets/hero/umrah-makkah.jpg";
import visa from "@/assets/hero/visa-madinah.jpg";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { Accent } from "@/components/ui/Accent";
import { flipRtl } from "@/components/ui/styles";

/** The International side of the Tours page: the agency's services abroad, each on its own page, and a way to ask for anywhere else. */
export function InternationalTrips({ t, locale }: { t: Dictionary; locale: Locale }) {
  const x = t.tours.intl;
  const services = [
    { path: "umrah", image: umrah, position: "30% 55%", ...t.services.items.umrah },
    { path: "hajj", image: hajj, position: "50% 40%", ...t.services.items.hajj },
    { path: "visas", image: visa, position: "55% 35%", ...t.services.items.visas },
    { path: "flights", image: flights, position: "50% 40%", ...t.services.items.flights },
    { path: "hotels", image: hotels, position: "50% 20%", ...t.services.items.hotels },
  ];
  return (
    <div className="mt-7 sm:mt-10">
      <h3 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
        <Accent text={x.title} className="text-sky-600" />
      </h3>
      <p className="mt-2 max-w-2xl text-ink-muted">{x.subtitle}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {services.map((service) => (
          <li key={service.path}>
            <Link href={`/${locale}/${service.path}`} className="group flex h-full overflow-hidden rounded-xl bg-white ring-1 ring-line transition-shadow hover:shadow-card hover:ring-sky sm:flex-col">
              <span className="relative block w-28 shrink-0 bg-surface sm:aspect-[16/10] sm:w-full">
                <Image src={service.image} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 112px" className="object-cover" style={{ objectPosition: service.position }} />
              </span>
              <span className="flex flex-1 flex-col p-3.5 sm:p-5">
                <span className="text-base font-bold text-navy sm:text-lg">{service.title}</span>
                <span className="mt-1 text-[0.8125rem] text-ink-muted sm:text-[0.9375rem]">{service.text}</span>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-[0.8125rem] font-semibold text-sky-700 group-hover:text-navy sm:text-sm">
                  {x.open}
                  <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
                </span>
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link href={`/${locale}/request?service=flights&details=${encodeURIComponent(x.askDetails)}`} className="flex h-full min-h-32 flex-col justify-center gap-3 rounded-xl bg-navy p-5 text-white transition-colors hover:bg-navy-800 sm:p-6">
            <Compass className="size-7 text-sky" strokeWidth={1.5} aria-hidden="true" />
            <span className="inline-flex items-center gap-2 text-base font-bold sm:text-lg">
              {x.ask}
              <ArrowRight className={`size-5 shrink-0 ${flipRtl}`} aria-hidden="true" />
            </span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
