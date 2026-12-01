"use client";

import { useSyncExternalStore } from "react";

// One place that listens for the browser's "this portal can be installed" message, shared by the sidebar and the phone's More menu (the
// message arrives only once, so two separate listeners could not both have it). The same file serves the public website
// (frontend/src/components/site/install-store.ts): the two apps are built and deployed apart, so each has its own copy.

/** The browser's own install prompt (Chrome, Edge, Samsung Internet): it hands the page an event to keep until the visitor taps. */
export type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

type Snapshot = { event: InstallEvent | null; installed: boolean };

let snapshot: Snapshot = { event: null, installed: false };
const serverSnapshot: Snapshot = { event: null, installed: false };
const listeners = new Set<() => void>();
let watching = false;

function set(next: Snapshot) {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

function watch() {
  if (watching) return;
  watching = true;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    set({ ...snapshot, event: event as InstallEvent });
  });
  window.addEventListener("appinstalled", () => set({ event: null, installed: true }));
}

function subscribe(listener: () => void) {
  watch();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Opens the browser's install dialog; true when the visitor accepted. Does nothing where the browser gave no event. */
export async function promptInstall(): Promise<boolean> {
  const event = snapshot.event;
  if (!event) return false;
  await event.prompt();
  const { outcome } = await event.userChoice;
  set({ ...snapshot, event: null });
  return outcome === "accepted";
}

/** What this device is, read in the browser only. */
function device() {
  const ua = navigator.userAgent;
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  // iPhone and iPad (iPadOS says it is a Mac): no install event exists there, only Share > Add to Home Screen, and only in Safari.
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const safariIos = apple && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
  return { standalone, safariIos };
}

const never = () => () => {};

/**
 * The install state for a component. `ready` is false on the server and during the first browser render (so the page the server sent
 * matches), then true: until then nothing install-related should be shown.
 */
export function useInstall() {
  const state = useSyncExternalStore(subscribe, () => snapshot, () => serverSnapshot);
  const ready = useSyncExternalStore(never, () => true, () => false);
  const { standalone, safariIos } = ready ? device() : { standalone: true, safariIos: false };
  return { ...state, ready, standalone, safariIos };
}
