import type { ReactNode } from "react";
import Link from "next/link";
import {
  Accessibility, BadgeCheck, Bed, BedDouble, BedSingle, Bell, Building2, Bus, CalendarDays, CarFront, CircleHelp, Clock, CloudRain, Compass, Eye, Globe, HeartHandshake, HeartPulse,
  Landmark, MapPin, Moon, Navigation, Package, PhoneCall, PiggyBank, Plane, PlaneLanding, Route, ShieldCheck, Stamp, Star, Sun, Syringe, Users, UsersRound, UserRound, Wallet, type LucideIcon,
} from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import flightsMadinah from "@/assets/hero/flights-madinah.jpg";
import hajjHaram from "@/assets/hero/hajj-haram.jpg";
import { HolyCities, PhotoBand } from "@/components/umrah/UmrahGuide";
import { AnchorBar, CardsBlock, ChecklistBlock, TimelineBlock, type CardsT } from "./ExtraBlocks";

type X = Dictionary["extras"];

const anchors = (items: { id: string; t: { title: string } }[]) => items.map(({ id, t }) => ({ id, title: t.title }));

// The extra sections of each tab (docs/plan/03-website.md): everything a visitor may look for before asking for a
// price. Each function returns the sections in reading order plus, through `anchors`, the "On this page" chips.

export function umrahAnchors(x: X["umrah"], cities: { title: string }) {
  return anchors([
    { id: "levels", t: x.levels }, { id: "rituals", t: x.rituals }, { id: "cities", t: cities }, { id: "who", t: x.who },
    { id: "prepare", t: x.prepare }, { id: "pack", t: x.pack }, { id: "help", t: x.help },
  ]);
}
/**
 * The Umrah guide, in reading order: the levels, the rites (after a photo of the Haram), Makkah and Madinah, who can travel,
 * then the preparation chapter (after a photo of Madinah): before you travel, the documents (`documents`, from the page),
 * what to pack, and help during the trip.
 */
export function UmrahExtras({ x, u, documents }: { x: X["umrah"]; u: Dictionary["umrah"]; documents: ReactNode }) {
  return (
    <>
      <CardsBlock id="levels" t={x.levels} icons={[BadgeCheck, Star, Moon]} columns={3} />
      <PhotoBand image={hajjHaram} position="50% 42%" eyebrow={u.cities.makkah.name} text={u.bands.makkah} />
      <TimelineBlock id="rituals" t={x.rituals} />
      <HolyCities t={u.cities} />
      <CardsBlock id="who" t={x.who} icons={[Users, UserRound, Accessibility, Building2]} columns={4} tone="surface" />
      <PhotoBand image={flightsMadinah} position="50% 45%" eyebrow={u.cities.madinah.name} text={u.bands.madinah} />
      <CardsBlock id="prepare" t={x.prepare} icons={[HeartPulse, Stamp, Wallet, Users]} columns={4} />
      {documents}
      <ChecklistBlock id="pack" t={x.pack} />
      <CardsBlock id="help" t={x.help} icons={[UserRound, HeartPulse, MapPin, PhoneCall]} columns={4} tone="surface" />
    </>
  );
}

export function hajjAnchors(x: X["hajj"]) {
  return anchors([{ id: "season", t: x.season }, { id: "requirements", t: x.who }, { id: "days", t: x.rituals }, { id: "pack", t: x.pack }]);
}
export function HajjExtras({ x }: { x: X["hajj"] }) {
  return (
    <>
      <TimelineBlock id="season" t={x.season} />
      <CardsBlock id="requirements" t={x.who} icons={[HeartPulse, Stamp, Syringe, UserRound, ShieldCheck]} columns={3} />
      <TimelineBlock id="days" t={x.rituals} />
      <ChecklistBlock id="pack" t={x.pack} />
    </>
  );
}

export function flightsAnchors(x: X["flights"]) {
  return anchors([{ id: "routes", t: x.routes }, { id: "more", t: x.services }, { id: "tips", t: x.tips }]);
}
export function FlightsExtras({ x }: { x: X["flights"] }) {
  return (
    <>
      <CardsBlock id="routes" t={x.routes} icons={[MapPin, Globe, Compass, Plane, Navigation]} columns={3} />
      <CardsBlock id="more" t={x.services} icons={[Users, Bell, Accessibility, Package]} columns={4} tone="surface" />
      <ChecklistBlock id="tips" t={x.tips} />
    </>
  );
}

export function visasAnchors(x: X["visas"]) {
  return anchors([{ id: "types", t: x.types }, { id: "tips", t: x.tips }]);
}
export function VisasExtras({ x }: { x: X["visas"] }) {
  return (
    <>
      <CardsBlock id="types" t={x.types} icons={[Stamp, Globe, Clock, CircleHelp]} columns={4} />
      <ChecklistBlock id="tips" t={x.tips} tone="surface" />
    </>
  );
}

export function hotelsAnchors(x: X["hotels"]) {
  return anchors([{ id: "stay", t: x.tiers }, { id: "rooms", t: x.rooms }, { id: "transport", t: x.transport }]);
}
export function HotelsExtras({ x }: { x: X["hotels"] }) {
  return (
    <>
      <CardsBlock id="stay" t={x.tiers} icons={[Star, BedDouble, PiggyBank]} columns={3} />
      <CardsBlock id="rooms" t={x.rooms} icons={[BedSingle, BedDouble, Bed, UsersRound]} columns={4} tone="surface" />
      <CardsBlock id="transport" t={x.transport} icons={[PlaneLanding, Route, Landmark, CarFront, Bus]} columns={3} />
    </>
  );
}

export function ToursExtras({ x }: { x: X["tours"] }) {
  return <CardsBlock id="season" t={x.season} icons={[Sun, CloudRain, CalendarDays]} columns={3} />;
}

export function AboutExtras({ x }: { x: X["about"] }) {
  return (
    <>
      <CardsBlock id="values" t={x.values} icons={[ShieldCheck, HeartHandshake, Moon, Eye]} columns={4} />
      <ChecklistBlock id="promises" t={x.promises} tone="surface" />
    </>
  );
}

/**
 * Contact page extras: opening times, who handles what (each card opens the request for that service), visiting, urgent help.
 * `hours` is the opening-times text the agency wrote in the Staff Portal (in the visitor's language); without it the built-in text shows.
 */
export function ContactExtras({ x, locale, hours }: { x: X["contact"]; locale: Locale; hours?: string }) {
  const services = ["umrah", "flights", "visas", "hotels", "tours"] as const;
  const icons: LucideIcon[] = [Moon, Plane, Stamp, BedDouble, Compass, Wallet];
  const hrefs = [...services.map((s) => `/${locale}/request?service=${s}`), `/${locale}/track`];
  const departments: CardsT = x.departments;
  return (
    <>
      <section aria-labelledby="hours-title" className="cv-auto py-14 sm:py-20">
        <div className="page-container grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl bg-navy p-6 text-white sm:p-8">
            <h2 id="hours-title" className="flex items-center gap-3 text-2xl font-bold">
              <Clock className="size-7 shrink-0 text-sky" aria-hidden="true" />
              {x.hours.title}
            </h2>
            <p className="mt-3 text-lg text-on-navy">{hours || x.hours.text}</p>
          </div>
          <div className="rounded-3xl bg-sky-50 p-6 ring-1 ring-sky-100 sm:p-8">
            <h2 className="flex items-center gap-3 text-2xl font-bold text-navy">
              <Bell className="size-7 shrink-0 text-sky-700" aria-hidden="true" />
              {x.emergency.title}
            </h2>
            <p className="mt-3 text-lg text-ink-muted">{x.emergency.text}</p>
          </div>
        </div>
      </section>

      <section id="departments" aria-labelledby="departments-title" className="cv-auto scroll-mt-24 bg-surface py-14 sm:py-20">
        <div className="page-container">
          <h2 id="departments-title" className="text-3xl font-bold tracking-tight text-navy sm:text-[2.6rem]">
            {departments.title.replace(/\*/g, "")}
          </h2>
          <p className="mt-3 text-lg text-ink-muted">{departments.subtitle}</p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departments.items.map((item, i) => {
              const Icon = icons[i % icons.length];
              return (
                <li key={item.title}>
                  <Link href={hrefs[i] ?? `/${locale}/request`} className="group flex h-full items-start gap-4 rounded-2xl bg-white p-5 shadow-card ring-1 ring-line transition-colors hover:ring-sky">
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-sky-50 text-sky-700 transition-colors group-hover:bg-sky group-hover:text-navy">
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-lg font-bold text-navy">{item.title}</span>
                      <span className="mt-1 block text-ink-muted">{item.text}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <TimelineBlock id="visit" t={x.visit} tone="white" />
    </>
  );
}

export { AnchorBar };
