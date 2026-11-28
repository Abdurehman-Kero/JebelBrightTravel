type Props = {
  slides: { id: string; label: string }[];
  index: number;
  /** False for reduced motion and data saver: no timer. */
  auto: boolean;
  running: boolean;
  slideMs: number;
  labels: { showSlide: string };
  onSelect: (index: number) => void;
  /** Called when the active bar finishes filling: the bar is the slideshow's only timer. */
  onEnd: () => void;
};

/**
 * Slide timer and navigation for the hero (used inside the client HeroSlideshow): one thin bar per slide.
 * The hero renders it twice (top on phones, bottom row on wide screens); the hidden copy is
 * display:none, so its animation never runs and only the visible one advances the slides.
 */
export function HeroProgress({ slides, index, auto, running, slideMs, labels, onSelect, onEnd }: Props) {
  const playState = { animationPlayState: running ? "running" : "paused" } as const;

  return (
    <div>
      <ol className="grid grid-cols-5 gap-2">
        {slides.map((s, i) => {
          const active = i === index;
          const fill = active ? (auto ? "animate-progress" : "scale-x-100") : i < index ? "scale-x-100" : "scale-x-0";
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-label={labels.showSlide.replace("{name}", s.label)}
                aria-current={active ? "true" : undefined}
                className="group block w-full py-2"
              >
                <span className="block h-1 overflow-hidden rounded-full bg-white/25 transition-colors group-hover:bg-white/40">
                  <span
                    key={active ? `bar-${index}` : `idle-${i}`}
                    className={`block h-full origin-left rounded-full bg-sky rtl:origin-right ${fill}`}
                    style={active && auto ? { ["--slide-ms" as string]: `${slideMs}ms`, ...playState } : undefined}
                    onAnimationEnd={active && auto ? onEnd : undefined}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
