"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { promptInstall, useInstall } from "./install-store";

/**
 * "Install app" for the Staff Portal: a row in the sidebar (wide screens, dark) and in the phone's More menu (light), always there except inside
 * the installed app itself. What a tap does depends on where the page is open: Chrome, Edge and Samsung Internet open their install dialog;
 * Safari on iPhone and iPad shows the Share steps; anywhere else it says where to open the page to install it. Nothing is downloaded for it.
 */
export function InstallButton({ label, tipIos, tipOther, variant }: { label: string; tipIos: string; tipOther: string; variant: "dark" | "light" }) {
  const { event, installed, ready, standalone, safariIos } = useInstall();
  const [tip, setTip] = useState(false);
  if (!ready || standalone || installed) return null;

  const onTap = async () => {
    if (event) await promptInstall();
    else setTip((open) => !open);
  };
  const dark = variant === "dark";

  return (
    <>
      <button
        type="button"
        onClick={onTap}
        aria-expanded={event ? undefined : tip}
        className={
          dark
            ? "flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-start text-[0.95rem] font-medium text-on-navy transition-colors hover:bg-white/5 hover:text-white"
            : "flex min-h-11 w-full items-center gap-3 rounded-xl bg-white px-3 text-start text-[0.95rem] font-medium text-navy shadow-card ring-1 ring-line hover:bg-surface"
        }
      >
        <Download className={`size-5 shrink-0 ${dark ? "" : "text-sky-700"}`} aria-hidden="true" />
        {label}
      </button>
      {tip && !event && (
        <p role="status" className={dark ? "rounded-xl bg-white/5 p-3 text-xs leading-snug text-on-navy" : "rounded-xl bg-white p-3 text-sm leading-snug text-navy shadow-card ring-1 ring-line"}>
          {safariIos ? tipIos : tipOther}
        </p>
      )}
    </>
  );
}
