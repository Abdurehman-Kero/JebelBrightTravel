import { flipRtl } from "@/components/ui/styles";

/** The shades over the hero's photo that keep the white text readable, one set for each screen size. */
export function HeroShades() {
  return (
    <>
      {/* Phones: deep navy behind the header and the text, the photo clear below it, navy again behind the shortcuts and
          the floating buttons; a second, light shade on the start side, behind the text. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(16_26_58/0.94)_0%,rgb(16_26_58/0.72)_20%,rgb(16_26_58/0.45)_42%,rgb(16_26_58/0.1)_60%,rgb(16_26_58/0.42)_74%,rgb(16_26_58/0.8)_87%,rgb(16_26_58/0.95)_100%)] sm:hidden" />
      <div className={`absolute inset-0 bg-[linear-gradient(90deg,rgb(16_26_58/0.45)_0%,rgb(16_26_58/0.15)_60%,rgb(16_26_58/0)_90%)] sm:hidden ${flipRtl}`} />
      {/* Tablets: the text covers the whole photo, so a shade runs top to bottom, deepest behind the text. */}
      <div className="absolute inset-0 hidden bg-[linear-gradient(180deg,rgb(16_26_58/0.72)_0%,rgb(16_26_58/0.6)_35%,rgb(16_26_58/0.68)_65%,rgb(16_26_58/0.9)_100%)] sm:block lg:hidden" />
      {/* Wide screens: one smooth navy shade from the start side, deep behind the text and gone where the photo's subject is,
          so the picture runs under the whole hero without an edge; a light strip behind the header's links and a soft one at
          the bottom, where the page continues. */}
      <div className={`absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(16_26_58/0.9)_0%,rgb(16_26_58/0.82)_30%,rgb(16_26_58/0.64)_47%,rgb(16_26_58/0.26)_62%,rgb(16_26_58/0)_76%)] lg:block ${flipRtl}`} />
      <div className="absolute inset-x-0 top-0 hidden h-40 bg-gradient-to-b from-navy-950/65 to-transparent sm:block" />
      <div className="absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-navy-950/60 to-transparent lg:block" />
    </>
  );
}
