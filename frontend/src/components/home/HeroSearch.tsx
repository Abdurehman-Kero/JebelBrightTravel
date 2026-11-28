import { ArrowRight, ChevronDown } from "lucide-react";
import { btn, flipRtl } from "@/components/ui/styles";

type Props = {
  action: string;
  options: { value: string; label: string }[];
  /** The chosen service; follows the current slide until the visitor picks one. */
  service: string;
  onService: (value: string) => void;
  details: string;
  onDetails: (value: string) => void;
  /** One example per slide, shown while the field is empty. */
  examples: string[];
  index: number;
  prev: number | null;
  changed: boolean;
  labels: { service: string; details: string; submit: string };
  className?: string;
};

/**
 * The hero's request bar (used inside the client HeroSlideshow): a dark see-through bar over the photo with
 * the sky button inside. No backdrop blur: it is costly to paint while scrolling (AGENTS.md, rule 3).
 */
export function HeroSearch({ action, options, service, onService, details, onDetails, examples, index, prev, changed, labels, className = "" }: Props) {
  return (
    <form
      action={action}
      method="get"
      className={`grid rounded-2xl bg-navy-950/50 p-1.5 ring-1 ring-white/30 transition-shadow focus-within:ring-white/60 sm:flex sm:items-center sm:p-2 ${className}`}
    >
      <label className="sr-only" htmlFor="hero-service">{labels.service}</label>
      <div className="relative border-b border-white/15 sm:shrink-0 sm:border-e sm:border-b-0">
        <select
          id="hero-service"
          name="service"
          value={service}
          onChange={(e) => onService(e.target.value)}
          className="h-12 w-full cursor-pointer appearance-none rounded-xl bg-transparent ps-4 pe-10 font-semibold text-white focus-visible:outline-sky sm:h-14 sm:w-56 [&>option]:bg-white [&>option]:font-normal [&>option]:text-navy"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-white/70" />
      </div>

      <label className="sr-only" htmlFor="hero-details">{labels.details}</label>
      <div className="relative min-w-0 flex-1">
        <input
          id="hero-details"
          name="details"
          type="text"
          value={details}
          onChange={(e) => onDetails(e.target.value)}
          className="h-12 w-full rounded-xl bg-transparent px-4 text-white focus-visible:outline-sky sm:h-14 sm:px-5"
        />
        {/* Example text that crossfades with the slides (a native placeholder cannot animate). */}
        {!details && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid items-center overflow-hidden px-4 text-white/60 sm:px-5">
            {prev !== null && (
              <span key={`ex-out-${prev}`} className="animate-word-out truncate [grid-area:1/1]">{examples[prev]}</span>
            )}
            <span key={`ex-in-${index}`} className={`truncate [grid-area:1/1] ${changed ? "animate-fade-up" : ""}`}>{examples[index]}</span>
          </span>
        )}
      </div>

      <button type="submit" className={`${btn("accent", "md")} caps font-medium mt-1.5 w-full sm:mt-0 sm:min-h-14 sm:w-auto sm:px-8`}>
        {labels.submit}
        <ArrowRight className={`size-4.5 ${flipRtl}`} aria-hidden="true" />
      </button>
    </form>
  );
}
