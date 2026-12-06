"use client";

import { useRef, useState } from "react";
import { Loader2, Pause, Play } from "lucide-react";
import { clock } from "./chat-format";
import type { ChatLabels } from "./types";

// Only one voice message plays at a time: starting another stops the one before it.
let playing: HTMLAudioElement | null = null;

type Props = { src: string | null; seconds: number; mine: boolean; t: Pick<ChatLabels, "playVoice" | "pauseVoice" | "voiceProgress"> };

/**
 * A voice message: a round play button, a bar to skip through it and the time. The sound is only fetched when it is played (`preload="none"`), so a
 * conversation with many voice messages stays light. While it is still being sent (`src` is empty) it shows a spinner instead of the button.
 */
export function VoicePlayer({ src, seconds, mine, t }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const [on, setOn] = useState(false);
  const [at, setAt] = useState(0);
  const total = Math.max(1, seconds);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) void el.play().catch(() => setOn(false));
    else el.pause();
  };

  return (
    <div className="flex w-56 max-w-full items-center gap-2">
      {src ? (
        <button
          type="button"
          onClick={toggle}
          aria-label={on ? t.pauseVoice : t.playVoice}
          title={on ? t.pauseVoice : t.playVoice}
          className={`grid size-11 shrink-0 place-items-center rounded-full ${mine ? "bg-white/20 text-white hover:bg-white/30" : "bg-royal-fill text-white hover:bg-navy-800"}`}
        >
          {on ? <Pause className="size-5" aria-hidden="true" /> : <Play className="size-5 translate-x-px rtl:-translate-x-px" aria-hidden="true" />}
        </button>
      ) : (
        <span className="grid size-11 shrink-0 place-items-center">
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0 flex-1" dir="ltr">
        <input
          type="range"
          min={0}
          max={total}
          step={0.1}
          value={Math.min(at, total)}
          disabled={!src}
          aria-label={t.voiceProgress}
          onChange={(event) => {
            const value = Number(event.target.value);
            setAt(value);
            if (audio.current) audio.current.currentTime = value;
          }}
          className={`block h-5 w-full cursor-pointer ${mine ? "accent-white" : "accent-royal-fill"}`}
        />
        <span className={`block text-xs tabular-nums ${mine ? "text-white/80" : "text-ink-muted"}`}>
          {clock(on || at > 0 ? at : total)}
          {(on || at > 0) && ` / ${clock(total)}`}
        </span>
      </div>
      {src && (
        <audio
          ref={audio}
          src={src}
          preload="none"
          onPlay={(event) => {
            if (playing && playing !== event.currentTarget) playing.pause();
            playing = event.currentTarget;
            setOn(true);
          }}
          onPause={() => setOn(false)}
          onEnded={() => {
            setOn(false);
            setAt(0);
          }}
          onTimeUpdate={(event) => setAt(event.currentTarget.currentTime)}
        />
      )}
    </div>
  );
}
