import { ChevronDown, MessageCircle, Phone, Send } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { getContact } from "@/lib/contact";
import { btn } from "@/components/ui/styles";
import { ChatLinks } from "./ChatLinks";

const popover = "absolute bottom-full mb-3 w-64 rounded-2xl border border-line bg-white p-2 shadow-pop";

/** Phones: a fixed bar with the three actions that matter most (decision: help is one tap away). */
export async function MobileActionBar({ t, requestHref }: { t: Dictionary["common"]; requestHref: string }) {
  const { mainPhone } = await getContact();
  return (
    <>
      <input id="action-bar-hide" type="checkbox" className="sr-only lg:hidden" />
      <div className="action-bar fixed inset-x-0 bottom-0 z-40 lg:hidden">
        <div className="action-bar-body relative border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
          <label
            htmlFor="action-bar-hide"
            className="action-bar-tab absolute bottom-full left-1/2 grid h-6 w-12 -translate-x-1/2 cursor-pointer place-items-center rounded-t-lg border border-b-0 border-line bg-white text-ink-muted"
          >
            <span className="sr-only">{t.toggleBar}</span>
            <ChevronDown className="action-bar-chevron size-4 transition-transform" aria-hidden="true" />
          </label>
          <div className="grid h-[var(--action-bar-h)] grid-cols-[1fr_1fr_1.25fr] items-center gap-2 px-3">
            <a href={`tel:${mainPhone.tel}`} className={btn("outline", "bar")}>
              <Phone className="size-4" aria-hidden="true" />
              {t.call}
            </a>
            <details data-popover className="relative">
              <summary className={`${btn("outline", "bar")} w-full`}>
                <MessageCircle className="size-4" aria-hidden="true" />
                {t.chat}
              </summary>
              <div className={`${popover} start-1/2 -translate-x-1/2 rtl:translate-x-1/2`}>
                <ChatLinks t={t} />
              </div>
            </details>
            <a href={requestHref} className={btn("accent", "bar")}>
              <Send className="size-4 rtl:-scale-x-100" aria-hidden="true" />
              {t.request}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

/** Wide screens: a chat button in the bottom-right corner (the language pill sits bottom-left). */
export function ChatButton({ t }: { t: Dictionary["common"] }) {
  return (
    <details data-popover dir="ltr" className="fixed bottom-6 right-6 z-40 hidden lg:block">
      <summary className="flex h-12 items-center gap-2 rounded-full bg-navy ps-4 pe-5 font-semibold text-white shadow-pop ring-1 ring-white/10 hover:bg-navy-800">
        <MessageCircle className="size-5 text-sky" aria-hidden="true" />
        {t.chatWithUs}
      </summary>
      <div className={`${popover} right-0`} dir="auto">
        <ChatLinks t={t} withCall />
      </div>
    </details>
  );
}
