import { getFaq } from "@/lib/content";
import { getPageDictionary } from "@/lib/page-dictionary";
import { faqItems } from "@/lib/faq";
import { About } from "@/components/home/About";
import { Announcements } from "@/components/home/Announcements";
import { Departures } from "@/components/home/Departures";
import { GalleryStrip } from "@/components/gallery/GalleryStrip";
import { Hero } from "@/components/home/Hero";
import { OfficeSlides } from "@/components/home/OfficeSlides";
import { Tours } from "@/components/home/Tours";
import { ServiceGrid } from "@/components/home/ServiceGrid";
import { ContactSection, FaqPreview } from "@/components/home/SocialProofAndHelp";
import { TravelerStories } from "@/components/home/TravelerStories";
import { TripVideos } from "@/components/home/TripVideos";
import { HowItWorks, WhyUs } from "@/components/home/TrustAndSteps";

// Home page. Order follows how visitors decide: what do you offer → what is new (announcements) → show me (videos) →
// where do I go (the office, right after the trip photos) → when can I go → can I trust you → how does it work → help.
export default async function HomePage() {
  const { locale, t } = await getPageDictionary(); // the dictionary with the texts staff wrote (About, why us, how it works) put in
  // The first five general questions (written in the Staff Portal; the dictionaries' own five only if the API cannot be reached).
  const homeFaq = faqItems(await getFaq(), ["general"], locale, Object.values(t.faq.items)).slice(0, 5);
  return (
    <>
      <Hero t={t} locale={locale} />
      <ServiceGrid t={t.services} common={t.common} locale={locale} />
      <Announcements t={t.announcements} common={t.common} locale={locale} />
      <TripVideos t={t.videos} common={t.common} locale={locale} />
      <GalleryStrip t={t.galleryPage} common={t.common} locale={locale} tone="surface" />
      <OfficeSlides t={t.office} />
      <Departures t={t.departures} common={t.common} locale={locale} />
      <WhyUs t={t.why} />
      <HowItWorks t={t.how} />
      <About t={t.about} pilgrimAlt={t.hero.imageAlt} locale={locale} />
      <Tours t={t.tours} common={t.common} locale={locale} />
      <TravelerStories t={t.testimonials} common={t.common} videos={t.videos} locale={locale} />
      <FaqPreview t={t.faq} locale={locale} items={homeFaq} />
      <ContactSection t={t.contact} common={t.common} />
    </>
  );
}
