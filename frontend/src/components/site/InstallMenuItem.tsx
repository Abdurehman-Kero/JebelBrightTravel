"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { btn } from "@/components/ui/styles";
import { promptInstall, useInstall } from "./install-store";

/**
 * "Install Jebel app" inside the phone menu: always there (unlike the floating pill, it cannot be hidden for good and does not depend on
 * the browser having offered installation), except inside the installed app itself. What a tap does depends on where the page is open:
 * Chrome, Edge and Samsung Internet open their install dialog; Safari on iPhone and iPad shows the Share steps; anywhere else
 * (Telegram's own browser, Firefox...) it says where to open the page to install it. Sits in the menu's grid of buttons.
 */
export function InstallMenuItem({ label, tipIos, tipOther }: { label: string; tipIos: string; tipOther: string }) {
  const { event, installed, ready, standalone, safariIos } = useInstall();
  const [tip, setTip] = useState(false);
  if (!ready || standalone || installed) return null;

  const onTap = async () => {
    if (event) await promptInstall();
    else setTip((open) => !open);
  };

  return (
    <div className="contents">
      <button type="button" onClick={onTap} aria-expanded={event ? undefined : tip} className={btn("outline", "sm")}>
        <Download className="size-4" aria-hidden="true" />
        {label}
      </button>
      {tip && !event && (
        <p role="status" className="rounded-xl bg-surface p-3 text-[0.85rem] leading-snug text-navy sm:col-span-2">
          {safariIos ? tipIos : tipOther}
        </p>
      )}
    </div>
  );
}
