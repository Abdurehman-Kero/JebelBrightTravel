// Shared class recipes. Buttons are compact on phones (36 to 44 px) and 48 px tall by default from sm up, and follow the brand
// readability rules: accent (sky) buttons always carry navy text.

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors duration-150 select-none [&>svg]:shrink-0";

const variants = {
  primary: "bg-navy text-white hover:bg-navy-800",
  accent: "bg-sky text-navy hover:bg-sky-300",
  outline: "border border-line bg-white text-navy hover:border-navy/30 hover:bg-surface",
  outlineLight: "border border-white/30 text-white hover:border-white/60 hover:bg-white/10",
  ghost: "text-navy hover:bg-surface",
} as const;

const sizes = {
  sm: "min-h-9 px-3.5 text-sm sm:min-h-10 sm:px-4",
  md: "min-h-10 px-4 text-sm sm:min-h-12 sm:px-5 sm:text-[0.95rem]",
  /** The phone action bar: three buttons share one row, so less padding (long words such as "Gaafadhaa" must fit). */
  bar: "min-h-9 rounded-lg px-2 text-sm",
  lg: "min-h-11 px-5 text-[0.95rem] sm:min-h-14 sm:px-6 sm:text-base",
} as const;

export function btn(variant: keyof typeof variants = "primary", size: keyof typeof sizes = "md"): string {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}

export const card = "rounded-2xl border border-line bg-white shadow-card";

/** Card rows that swipe sideways on phones (the next card peeks in) and become a 3-column grid from md. */
export const swipeRow =
  "scrollbar-none -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0";
export const swipeItem = "w-[84%] shrink-0 snap-start sm:w-[58%] md:w-auto";

/** Icon flip for arrows and other direction-dependent shapes in right-to-left languages. */
export const flipRtl = "rtl:-scale-x-100";
