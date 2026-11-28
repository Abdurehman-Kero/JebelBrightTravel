"use client";

import { useSyncExternalStore } from "react";

// Visitor preferences that stop automatic motion and media: "reduce motion" and the browser's data saver.
// Server render and first paint assume neither; the real value arrives right after hydration.

const subscribeNever = () => () => {};

export function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function useSaveData() {
  return useSyncExternalStore(
    subscribeNever,
    () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData),
    () => false,
  );
}

/** True once the visitor has clicked, tapped or pressed a key on this page: browsers only then allow sound to start. */
export function hasUserActivation(): boolean {
  return Boolean((navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } }).userActivation?.hasBeenActive);
}
