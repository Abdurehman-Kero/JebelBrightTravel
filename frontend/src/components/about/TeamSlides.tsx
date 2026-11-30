import atTheDesk from "@/assets/team/at-the-desk.jpg";
import airportThree from "@/assets/team/airport-three.jpg";
import groupSelfie from "@/assets/team/group-selfie.jpg";
import hotelFour from "@/assets/team/hotel-four.jpg";
import madinahThree from "@/assets/team/madinah-three.jpg";
import madinahTwo from "@/assets/team/madinah-two.jpg";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { PhotoSlides } from "@/components/home/PhotoSlides";

/** The whole team, in the owner's photos (kept in `src/assets/team`, each a 3:4 portrait of at most 1200 px wide). */
const photos = [madinahThree, airportThree, hotelFour, madinahTwo, groupSelfie, atTheDesk];

/** The people of Jebel Bright (About page): the photos sliding sideways and a short line about the team under them. */
export function TeamSlides({ t, tone = "surface" }: { t: Dictionary["team"]; tone?: "white" | "surface" }) {
  return <PhotoSlides id="team" tone={tone} photos={photos.map((src) => ({ src, alt: t.alt }))} eyebrow={t.eyebrow} title={t.title} text={t.text} />;
}
