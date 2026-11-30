import deskPhoto from "@/assets/office/reception-desk.jpg";
import teamThree from "@/assets/office/team-three.jpg";
import teamTwo from "@/assets/office/team-two.jpg";
import teamThreeFlags from "@/assets/office/team-three-flags.jpg";
import teamThreeDesk from "@/assets/office/team-three-desk.jpg";
import teamFour from "@/assets/office/team-four.jpg";
import teamTwoTall from "@/assets/office/team-two-tall.jpg";
import teamTwoIhram from "@/assets/office/team-two-ihram.jpg";
import teamTwoWide from "@/assets/office/team-two-wide.jpg";
import teamTwoSuit from "@/assets/office/team-two-suit.jpg";
import teamTwoBanner from "@/assets/office/team-two-banner.jpg";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { PhotoSlides, type SlidePhoto } from "./PhotoSlides";

/**
 * The owner's photos of the Addis Ababa office (kept in `src/assets/office`, each at most 1600 px). Each card is a 3:4 portrait; the two
 * photos that are not that shape say which part to keep so the faces and the logo stay in view. `kind` picks the description read out
 * to screen readers: the first dictionary text is for the desk, the second for the team.
 */
const photos: { src: SlidePhoto["src"]; kind: "desk" | "team"; position?: string }[] = [
  { src: deskPhoto, kind: "desk" },
  { src: teamThree, kind: "team" },
  { src: teamTwo, kind: "team" },
  { src: teamThreeFlags, kind: "team" },
  { src: teamThreeDesk, kind: "team" },
  { src: teamFour, kind: "team" },
  { src: teamTwoTall, kind: "team", position: "50% 30%" },
  { src: teamTwoIhram, kind: "team" },
  { src: teamTwoWide, kind: "team", position: "40% 50%" },
  { src: teamTwoSuit, kind: "team" },
  { src: teamTwoBanner, kind: "team" },
];

/** The Addis Ababa office: the photos sliding sideways, and a short line under them (home page and About page). */
export function OfficeSlides({ t, tone = "white" }: { t: Dictionary["office"]; tone?: "white" | "surface" }) {
  return (
    <PhotoSlides
      id="office"
      tone={tone}
      photos={photos.map((photo) => ({ src: photo.src, position: photo.position, alt: t.alts[photo.kind === "desk" ? 0 : 1] }))}
      eyebrow={t.eyebrow}
      title={t.title}
      text={t.text}
    />
  );
}
