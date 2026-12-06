"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MAX_RECORD_SECONDS } from "./chat-format";

/** Why a recording could not start: the browser has no recorder, the person said no (or the site is blocked), or there is no microphone. */
export type RecorderProblem = "unsupported" | "blocked" | "missing";
export type Recording = { file: File; seconds: number };

// The first one the browser can make: Chrome and Edge give WebM, Firefox gives Ogg, Safari gives MP4. The API reads the kind from the bytes.
const TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];

function extensionOf(type: string): string {
  if (type.includes("webm")) return "webm";
  if (type.includes("ogg")) return "ogg";
  if (type.includes("mp4")) return "m4a";
  return "webm";
}

/**
 * Records a voice message from the microphone. `start` asks for the microphone (the browser asks the person the first time) and begins; `finish` stops
 * and gives the file with its length in seconds; `cancel` throws the recording away. The microphone is released as soon as it stops, and when the screen
 * closes. `seconds` counts up once a second while recording and `done` becomes true at the longest length, so the screen can send it by itself.
 */
export function useVoiceRecorder() {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const chunks = useRef<Blob[]>([]);
  const startedAt = useRef(0);

  const release = useCallback(() => {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    recorder.current = null;
    chunks.current = [];
    setRecording(false);
    setSeconds(0);
  }, []);

  // The clock of the recording.
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt.current) / 1000)), 250);
    return () => clearInterval(timer);
  }, [recording]);

  // Leaving the screen with the microphone open would leave it on.
  useEffect(() => () => stream.current?.getTracks().forEach((track) => track.stop()), []);

  const start = useCallback(async (): Promise<RecorderProblem | null> => {
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) return "unsupported";
    let media: MediaStream;
    try {
      media = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      return error instanceof DOMException && (error.name === "NotFoundError" || error.name === "OverconstrainedError") ? "missing" : "blocked";
    }
    const type = TYPES.find((candidate) => MediaRecorder.isTypeSupported(candidate));
    try {
      const next = new MediaRecorder(media, type ? { mimeType: type } : undefined);
      chunks.current = [];
      next.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.current.push(event.data);
      };
      next.start(1000);
      stream.current = media;
      recorder.current = next;
      startedAt.current = Date.now();
      setSeconds(0);
      setRecording(true);
      return null;
    } catch {
      media.getTracks().forEach((track) => track.stop());
      return "unsupported";
    }
  }, []);

  const finish = useCallback(
    (): Promise<Recording | null> =>
      new Promise((resolve) => {
        const current = recorder.current;
        if (!current) return resolve(null);
        const length = Math.min(MAX_RECORD_SECONDS, Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)));
        current.onstop = () => {
          const type = current.mimeType || "audio/webm";
          const blob = new Blob(chunks.current, { type });
          release();
          resolve(blob.size > 0 ? { file: new File([blob], `voice.${extensionOf(type)}`, { type }), seconds: length } : null);
        };
        if (current.state === "inactive") current.onstop(new Event("stop"));
        else current.stop();
      }),
    [release],
  );

  const cancel = useCallback(() => {
    const current = recorder.current;
    if (current) current.onstop = null;
    if (current && current.state !== "inactive") current.stop();
    release();
  }, [release]);

  return { recording, seconds, start, finish, cancel };
}
