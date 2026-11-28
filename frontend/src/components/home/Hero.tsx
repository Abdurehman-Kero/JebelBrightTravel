import { heroSlides, SLIDE_MS } from "@/content/hero-slides";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { HeroSlideshow, type SlideView } from "./HeroSlideshow";

/**
 * First impression: the agency's own tagline with the service changing ("Your Umrah, simplified." →
 * Hajj → visa → flight → hotel stay), over photos of Makkah and Madinah, with a request bar that follows
 * the current service. All text is prepared here on the server; the slideshow only switches between slides.
 */
export function Hero({ t, locale }: { t: Dictionary; locale: Locale }) {
  const h = t.hero;
  const href = (path: string) => `/${locale}/${path}`;
  const serviceLabel: Record<(typeof heroSlides)[number]["id"], string> = {
    umrah: t.nav.umrah,
    hajj: t.nav.hajj,
    visa: t.nav.visas,
    flights: t.nav.flights,
    hotels: t.services.items.hotels.title,
  };

  const slides: SlideView[] = heroSlides.map((s) => ({
    id: s.id,
    image: s.image,
    position: s.position,
    href: href(s.path),
    service: s.service,
    label: serviceLabel[s.id],
    word: h.slides[s.id].word,
    caption: h.slides[s.id].caption,
    example: h.slides[s.id].example,
  }));

  // "Your {service}, simplified." → the service word gets its own line between the two parts.
  const [before = "", after = ""] = h.title.split("{service}");

  return (
    <HeroSlideshow
      slides={slides}
      slideMs={SLIDE_MS}
      requestAction={href("request")}
      labels={{
        eyebrow: h.eyebrow,
        titleBefore: before.trim(),
        titleAfter: after.replace(/^[\s,،]+/, "").trim(),
        service: h.search.service,
        details: h.search.details,
        getPrice: t.common.getPrice,
        hint: `${h.cardSupportTitle} · ${h.cardSupportText}`,
        watch: h.secondary,
        popularLabel: h.popularLabel,
        showSlide: h.showSlide,
      }}
      options={[
        { value: "umrah", label: t.nav.umrah },
        { value: "hajj", label: t.nav.hajj },
        { value: "flights", label: t.services.items.flights.title },
        { value: "visas", label: t.nav.visas },
        { value: "tours", label: t.services.items.tours.title },
        { value: "hotels", label: t.services.items.hotels.title },
        { value: "transport", label: t.services.items.transport.title },
      ]}
      chips={[
        { href: href("umrah"), label: t.departures.levels.ramadan },
        { href: href("visas"), label: t.services.items.visas.title },
        { href: href("flights"), label: t.services.items.flights.title },
        { href: href("hajj"), label: t.nav.hajj },
        { href: href("tours"), label: t.services.items.tours.title },
      ]}
    />
  );
}
