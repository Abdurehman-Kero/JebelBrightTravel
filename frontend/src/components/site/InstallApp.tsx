"use client";

import { useState } from "react";
import { Download, X } from "lucide-react";
import { promptInstall, useInstall } from "./install-store";

const DISMISSED = "jb-install-dismissed";

const wasDismissed = () => {
  try {
    return localStorage.getItem(DISMISSED) === "1";
  } catch {
    return false; // storage blocked: the pill just shows again next time
  }
};

/**
 * "Install Jebel app": a small pill beside the language pill that adds the website to the home screen as an app (the manifest is
 * `app/manifest.ts`). On Chrome and Edge a tap opens the browser's own install dialog. iPhone and iPad have no such dialog, so a tap
 * shows how to do it by hand (Share, then Add to Home Screen). It shows only where installing is possible, never inside the installed app
 * itself, and the X hides it for good on this device (the phone menu keeps an "Install Jebel app" entry, see InstallMenuItem). Nothing is
 * downloaded for it and there is no scroll or timer code.
 */
export function InstallApp({ label, tip, close }: { label: string; tip: string; close: string }) {
  const { event, installed, ready, standalone, safariIos } = useInstall();
  // Read from the browser's storage on the first browser render; nothing is drawn until `ready`, so the server's page still matches.
  const [dismissed, setDismissed] = useState(() => typeof window !== "undefined" && wasDismissed());
  const [showTip, setShowTip] = useState(false);

  if (!ready || standalone || installed || dismissed || (!event && !safariIos)) return null;

  const install = async () => {
    if (event) await promptInstall();
    else setShowTip((open) => !open);
  };
  const hide = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED, "1");
    } catch {
      // see above
    }
  };

  return (
    <div dir="ltr" className="float-later fixed bottom-[calc(var(--action-bar-h)+env(safe-area-inset-bottom)+0.75rem)] left-[7.75rem] z-40 lg:bottom-6 lg:left-[7.9rem]">
      {showTip && (
        <p dir="auto" role="status" className="absolute bottom-full left-0 mb-3 w-60 rounded-2xl border border-line bg-white p-3 text-start text-sm text-navy shadow-pop">
          {tip}
        </p>
      )}
      <div className="flex h-11 items-center rounded-full bg-navy text-white shadow-pop ring-1 ring-white/10">
        <button type="button" onClick={install} className="flex h-11 items-center gap-2 rounded-s-full ps-2 pe-1.5 text-[0.8rem] font-semibold hover:bg-navy-800 sm:text-sm">
          <span aria-hidden="true" className="grid size-7 place-items-center rounded-full bg-white/15">
            <Download className="size-4" />
          </span>
          {/* Below 380 px the label goes, so the pill never reaches the chat icons; its name stays for screen readers. */}
          <span dir="auto" className="whitespace-nowrap max-[379px]:sr-only">{label}</span>
        </button>
        <button type="button" onClick={hide} aria-label={close} className="grid h-7 w-8 place-items-center border-s border-white/20 text-white/80 hover:text-white">
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
