import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";

type Props = {
  paused: boolean;
  /** It has really played at least once. */
  played: boolean;
  /** Recently touched: the controls show. */
  awake: boolean;
  soundOn: boolean;
  fullscreen: boolean;
  onPlay: () => void;
  onSound: () => void;
  onFullscreen: () => void;
  labels: { pause: string; resume: string; soundOn: string; soundOff: string; fullscreen: string; exitFullscreen: string };
};

const button = "inline-flex size-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-sky";

/** Our own controls over the YouTube picture: pause, sound and full screen. They fade away while it plays and nobody is touching it. */
export function TripControls({ paused, played, awake, soundOn, fullscreen, onPlay, onSound, onFullscreen, labels }: Props) {
  const show = awake || paused || !played;
  return (
    <>
      {/* Tap or click the picture to pause or resume; a paused video shows one clear play button. */}
      <button type="button" onClick={onPlay} aria-label={paused ? labels.resume : labels.pause} className="absolute inset-0 z-10 grid place-items-center">
        {paused && played && (
          <span className="grid size-16 place-items-center rounded-full bg-sky text-navy shadow-pop">
            <Play className="ms-1 size-7 fill-current" aria-hidden="true" />
          </span>
        )}
      </button>

      {/* Quiet reminder that the sound is off, while the controls are hidden. */}
      {!soundOn && !show && (
        <button type="button" onClick={onSound} aria-label={labels.soundOn} className={`${button} absolute bottom-3 end-3 z-20 bg-navy-950/60`}>
          <VolumeX className="size-5" aria-hidden="true" />
        </button>
      )}

      <div
        className={`absolute inset-x-0 bottom-0 z-20 flex items-center gap-2 bg-gradient-to-t from-navy-950/85 via-navy-950/40 to-transparent px-3 pb-3 pt-12 transition-opacity duration-300 ${show ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <button type="button" onClick={onPlay} aria-label={paused ? labels.resume : labels.pause} className={button}>
          {paused ? <Play className="size-4 fill-current" aria-hidden="true" /> : <Pause className="size-4 fill-current" aria-hidden="true" />}
        </button>
        <button type="button" onClick={onSound} aria-label={soundOn ? labels.soundOff : labels.soundOn} aria-pressed={soundOn} className={button}>
          {soundOn ? <Volume2 className="size-5" aria-hidden="true" /> : <VolumeX className="size-5" aria-hidden="true" />}
        </button>
        {!soundOn && <span className="text-sm font-semibold text-white">{labels.soundOn}</span>}
        <button type="button" onClick={onFullscreen} aria-label={fullscreen ? labels.exitFullscreen : labels.fullscreen} className={`${button} ms-auto`}>
          {fullscreen ? <Minimize className="size-5" aria-hidden="true" /> : <Maximize className="size-5" aria-hidden="true" />}
        </button>
      </div>
    </>
  );
}
