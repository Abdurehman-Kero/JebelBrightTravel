"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

/** The browser's own install prompt (Chrome, Edge, Samsung Internet): it hands the page an event to keep until the visitor taps. */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const DISMISSED = "jb-install-dismissed";

/**
 * "Install Jebel app": a small pill beside the language pill that adds the website to the home screen as an app (the manifest is
 * `app/manifest.ts`). On Chrome and Edge a tap opens the browser's own install dialog. iPhone and iPad have no such dialog, so a tap
 * shows how to do it by hand (Share, then Add to Home Screen). It shows only where installing is possible, never inside the installed app
 * itself, and the X hides it for good on this device (kept in the browser; if the browser refuses storage it simply comes back next
 * visit). Nothing is downloaded for it and there is no scroll or timer code.
 */
export function InstallApp({ label, tip, close }: { label: string; tip: string; close: string }) {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [gone, setGone] = useState(true);
  const [showTip, setShowTip] = useState(false);

  useEffect(() => {
    // The checks run in a timer, not inside the effect itself: the first render is the same on the server and in the browser (nothing),
    // and the pill appears only once the browser has said it can install.
    const detect = () => {
      const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
      let dismissed = false;
      try {
        dismissed = localStorage.getItem(DISMISSED) === "1";
      } catch {
        // storage blocked: the pill just shows again next time
      }
      if (standalone || dismissed) return;
      setGone(false);
      // Safari on iPhone and iPad (also iPadOS, which says it is a Mac): no install event exists there.
      const ua = navigator.userAgent;
      const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
      if (apple && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)) setIos(true);
    };
    const timer = window.setTimeout(detect, 0);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => setGone(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (gone || (!event && !ios)) return null;

  const install = async () => {
    if (event) {
      await event.prompt();
      const { outcome } = await event.userChoice;
      setEvent(null);
      if (outcome === "accepted") setGone(true);
    } else {
      setShowTip((open) => !open);
    }
  };
  const hide = () => {
    setGone(true);
    try {
      localStorage.setItem(DISMISSED, "1");
    } catch {
      // see above
    }
  };

  return (
    <div dir="ltr" className="fixed bottom-[calc(var(--action-bar-h)+env(safe-area-inset-bottom)+0.75rem)] left-[7.4rem] z-40 lg:bottom-6 lg:left-[7.9rem]">
      {showTip && (
        <p dir="auto" role="status" className="absolute bottom-full left-0 mb-3 w-60 rounded-2xl border border-line bg-white p-3 text-start text-sm text-navy shadow-pop">
          {tip}
        </p>
      )}
      <div className="flex h-11 items-center rounded-full bg-navy text-white shadow-pop ring-1 ring-white/10">
        <button type="button" onClick={install} className="flex h-11 items-center gap-2 rounded-s-full ps-2 pe-2 text-[0.8rem] font-semibold hover:bg-navy-800 sm:text-sm">
          <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-white/15">
            <Download className="size-4" />
          </span>
          {/* Below 380 px the label goes, so the pill never reaches the chat icons; its name stays for screen readers. */}
          <span dir="auto" className="whitespace-nowrap max-[379px]:sr-only">{label}</span>
        </button>
        <button type="button" onClick={hide} aria-label={close} className="grid h-7 w-9 place-items-center border-s border-white/20 text-white/80 hover:text-white">
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
