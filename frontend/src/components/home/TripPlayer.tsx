"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { hasUserActivation, useReducedMotion, useSaveData } from "./motion-prefs";
import { useYouTubePlayer, YT, type PlayerControls } from "./useYouTubePlayer";

type Props = {
  youtubeId: string;
  title: string;
  /** Picture shown until the video is really playing (and the play button before that). */
  poster: ReactNode;
  /** Small badges drawn over the picture (category, "Sample", length). */
  overlay?: ReactNode;
  /** The featured video may start by itself when it is scrolled into view. */
  auto: boolean;
  /** The visitor chose this video: start it, with sound. */
  chosen: boolean;
  onChoose: () => void;
  labels: { play: string; pause: string; resume: string; soundOn: string; soundOff: string; fullscreen: string; exitFullscreen: string };
};

/** How much of the player must be visible before it starts by itself. */
const START_RATIO = 0.6;
/** Below this much visible it pauses itself, so nothing plays (or downloads) off screen. */
const STOP_RATIO = 0.2;

/**
 * Featured trip video. When the visitor scrolls to it, it starts by itself: silently first (always allowed),
 * then, if the browser allows sound, the volume rises slowly from quiet to full. If the browser blocks sound
 * (no tap or key press on the page yet) the sound button stays available. It pauses when scrolled away and
 * has its own pause and sound buttons. It never starts by itself with reduced motion or data saver on.
 * Nothing from YouTube loads until the player is about to start.
 */
export function TripPlayer({ youtubeId, title, poster, overlay, auto, chosen, onChoose, labels }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const soundAsked = useRef(false);
  const pausedByUs = useRef(false);
  // Set when the visitor turns the sound off themselves: from then on we never switch it back on.
  const soundOff = useRef(false);
  // When we last asked for sound: a pause right after that means the browser refused the unmute (see handleState).
  const unmutedAt = useRef(0);
  const [armed, setArmed] = useState(false);
  const [inView, setInView] = useState(false);
  // False while the browser tab is hidden (another tab, a minimised window, a locked phone): the video then stops, sound and all.
  const [pageVisible, setPageVisible] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [wantSound, setWantSound] = useState(false);
  // Fallback: a few seconds after the embed has loaded, the cover picture goes even if no state message arrived.
  const [loaded, setLoaded] = useState(false);
  // The controls fade away while the video plays and the visitor is not touching it, so the picture stays clean.
  const [awake, setAwake] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const reduceMotion = useReducedMotion();
  const saveData = useSaveData();
  // Reactions to the player's own state changes (called from its message events, not from render).
  const handleState = (next: number, player: PlayerControls) => {
    if (next === YT.playing) {
      setUserPaused(false);
      // Subtitles drawn over the picture make it busy: the player stays clean.
      player.command("unloadModule", ["captions"]);
      player.command("unloadModule", ["cc"]);
      // First time it plays: raise the sound if the browser allows it (a tap on this video, or any earlier
      // tap or key press on the page).
      if (!soundAsked.current) {
        soundAsked.current = true;
        if (chosen || hasUserActivation()) {
          unmutedAt.current = performance.now();
          player.fadeIn();
          setWantSound(true);
        }
      }
    } else if (next === YT.paused) {
      // Some browsers refuse to unmute without a real tap, and then pause the video. If that happens right after
      // we asked for sound, go back to silent playing and leave the sound button for the visitor.
      if (performance.now() - unmutedAt.current < 2000 && !pausedByUs.current) {
        player.command("mute");
        player.command("playVideo");
        setWantSound(false);
        return;
      }
      // A pause we did not cause (the visitor tapped the picture or our pause button) is the visitor's pause.
      if (pausedByUs.current) pausedByUs.current = false;
      else setUserPaused(true);
    }
  };
  const { state, muted, command, listen, fadeIn, stopFade } = useYouTubePlayer(frame, handleState);

  const mayAutoStart = auto && !reduceMotion && !saveData;
  const mounted = armed || chosen;
  const played = state === YT.playing || state === YT.paused || state === YT.ended;
  const soundOn = wantSound && muted !== true;

  // Watch the player's position only while it could still start, or is running.
  useEffect(() => {
    const node = box.current;
    if (!node || (!mayAutoStart && !mounted)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= START_RATIO) {
          setInView(true);
          if (mayAutoStart) setArmed(true);
        } else if (entry.intersectionRatio < STOP_RATIO) {
          setInView(false);
        }
      },
      { threshold: [0, STOP_RATIO, START_RATIO] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [mayAutoStart, mounted]);

  useEffect(() => {
    const sync = () => setPageVisible(document.visibilityState === "visible");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  // It plays (and talks) only while the player is on screen AND the page is the one the visitor is looking at: pause otherwise,
  // carry on when both are true again (unless the visitor paused it).
  const active = inView && pageVisible;
  useEffect(() => {
    if (!active && state === YT.playing) {
      pausedByUs.current = true;
      command("pauseVideo");
    } else if (active && state === YT.paused && !userPaused) {
      command("playVideo");
    }
  }, [active, state, userPaused, command]);

  // Browsers allow sound only after the visitor has tapped, clicked or pressed a key on the page. While the video
  // plays silently, the first such action anywhere else on the page brings the sound in, rising from quiet.
  useEffect(() => {
    if (state !== YT.playing || wantSound || soundOff.current) return;
    const start = (event: Event) => {
      if (box.current?.contains(event.target as Node)) return; // the player's own buttons decide for themselves
      unmutedAt.current = performance.now();
      fadeIn();
      setWantSound(true);
    };
    window.addEventListener("pointerup", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerup", start);
      window.removeEventListener("keydown", start);
    };
  }, [state, wantSound, fadeIn]);

  const paused = state === YT.paused || state === YT.ended;
  const toggleSound = () => {
    if (soundOn) {
      soundOff.current = true;
      stopFade();
      command("mute");
      setWantSound(false);
    } else {
      soundOff.current = false;
      unmutedAt.current = performance.now();
      fadeIn();
      setWantSound(true);
    }
  };
  const togglePlay = () => {
    if (paused) {
      setUserPaused(false);
      command("playVideo");
    } else {
      command("pauseVideo");
    }
  };

  // Controls show for a moment after any touch, move or key press, and stay while paused.
  useEffect(() => {
    if (!awake || state !== YT.playing) return;
    const timer = setTimeout(() => setAwake(false), 3000);
    return () => clearTimeout(timer);
  }, [awake, state]);

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else box.current?.requestFullscreen?.().catch(() => {});
  };

  const showControls = awake || paused || !played;
  const button =
    "inline-flex size-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-sky";

  return (
    <div
      ref={box}
      onPointerMove={() => setAwake(true)}
      onPointerDown={() => setAwake(true)}
      onFocus={() => setAwake(true)}
      className="relative aspect-video overflow-hidden bg-navy-950"
    >
      {mounted && (
        // The iframe is taller than the picture on purpose: YouTube draws its title and share buttons in the strip above
        // the video, and the strip is cropped away, so nothing but the film shows.
        <iframe
          ref={frame}
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&mute=1&controls=0&rel=0&playsinline=1&modestbranding=1&iv_load_policy=3&cc_load_policy=0&disablekb=1&fs=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          onLoad={() => {
            listen();
            setTimeout(() => setLoaded(true), 3500);
          }}
          className="pointer-events-none absolute inset-x-0 -top-14 h-[calc(100%+7rem)] w-full"
        />
      )}

      {/* Picture and badges; fades away once the video is really playing. */}
      <div className={`absolute inset-0 transition-opacity duration-700 ${played || loaded ? "pointer-events-none opacity-0" : "opacity-100"}`}>
        {poster}
        {!mounted && (
          <button type="button" onClick={onChoose} aria-label={labels.play.replace("{title}", title)} className="group absolute inset-0">
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid size-18 place-items-center rounded-full bg-sky text-navy shadow-pop transition-transform group-hover:scale-105 sm:size-20">
                <Play className="ms-1 size-8 fill-current" aria-hidden="true" />
              </span>
            </span>
          </button>
        )}
        {overlay}
      </div>

      {mounted && (
        <>
          {/* Tap or click the picture to pause or resume; a paused video shows one clear play button. */}
          <button type="button" onClick={togglePlay} aria-label={paused ? labels.resume : labels.pause} className="absolute inset-0 z-10 grid place-items-center">
            {paused && played && (
              <span className="grid size-16 place-items-center rounded-full bg-sky text-navy shadow-pop">
                <Play className="ms-1 size-7 fill-current" aria-hidden="true" />
              </span>
            )}
          </button>

          {/* Quiet reminder that the sound is off, while the controls are hidden. */}
          {!soundOn && !showControls && (
            <button type="button" onClick={toggleSound} aria-label={labels.soundOn} className={`${button} absolute bottom-3 end-3 z-20 bg-navy-950/60`}>
              <VolumeX className="size-5" aria-hidden="true" />
            </button>
          )}

          <div
            className={`absolute inset-x-0 bottom-0 z-20 flex items-center gap-2 bg-gradient-to-t from-navy-950/85 via-navy-950/40 to-transparent px-3 pb-3 pt-12 transition-opacity duration-300 ${showControls ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            <button type="button" onClick={togglePlay} aria-label={paused ? labels.resume : labels.pause} className={button}>
              {paused ? <Play className="size-4 fill-current" aria-hidden="true" /> : <Pause className="size-4 fill-current" aria-hidden="true" />}
            </button>
            <button type="button" onClick={toggleSound} aria-label={soundOn ? labels.soundOff : labels.soundOn} aria-pressed={soundOn} className={button}>
              {soundOn ? <Volume2 className="size-5" aria-hidden="true" /> : <VolumeX className="size-5" aria-hidden="true" />}
            </button>
            {!soundOn && <span className="text-sm font-semibold text-white">{labels.soundOn}</span>}
            <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? labels.exitFullscreen : labels.fullscreen} className={`${button} ms-auto`}>
              {fullscreen ? <Minimize className="size-5" aria-hidden="true" /> : <Maximize className="size-5" aria-hidden="true" />}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
