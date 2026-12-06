import Link from "next/link";
import { Phone, Send, X } from "lucide-react";
import { siTelegram, siWhatsapp } from "simple-icons";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { getContact, whatsappLink } from "@/lib/contact";
import { BrandIcon } from "@/components/ui/icons";

/**
 * "Ready to go?": a small floating pill (and, on phones, a round call button) that slides in once the visitor has scrolled a little (CSS
 * scroll-linked animation, see `.plan-dock` in globals.css: no scroll code; browsers without it simply show it from the start). There is
 * no bar behind it: only the buttons themselves are solid, so the page shows through between them and the screen is used in full. The X
 * hides it for the rest of the visit (a checkbox before it, so no JavaScript). The wrapper lets touches through everywhere except on the
 * buttons.
 */
export async function PlanDock({ t, requestHref }: { t: Dictionary["common"]; requestHref: string }) {
  const { mainPhone } = await getContact();
  return (
    <>
      <input id="dock-hide" type="checkbox" className="sr-only" />
      <div className="plan-dock pointer-events-none fixed inset-x-0 bottom-0 z-40 flex items-center justify-center gap-2 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] lg:pb-6">
        <a
          href={`tel:${mainPhone.tel}`}
          aria-label={t.callUs}
          className="pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full bg-navy text-white shadow-pop ring-1 ring-white/10 hover:bg-navy-800 lg:hidden"
        >
          <Phone className="size-5" aria-hidden="true" />
        </a>
        <div className="pointer-events-auto flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-white ps-4 pe-1 shadow-pop ring-1 ring-line lg:flex-none lg:gap-4">
          <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-navy">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-success" />
            <span className="truncate">{t.readyToGo}</span>
          </span>
          <Link href={requestHref} className="ms-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-sky px-3.5 text-sm font-semibold text-navy hover:bg-sky-300 lg:ms-0">
            {t.planMyTrip}
            <Send className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
          </Link>
          <label htmlFor="dock-hide" aria-label={t.close} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-ink-muted hover:bg-surface">
            <X className="size-4" aria-hidden="true" />
          </label>
        </div>
      </div>
    </>
  );
}

/**
 * The two chat apps as plain round icons (WhatsApp above Telegram), on every screen; an app the agency does not use is left
 * out. Over the home hero on phones only Telegram shows at first, a little lower; WhatsApp joins after the first scroll
 * (owner design; see `.float-lift` and `.float-later` in globals.css).
 */
export async function ChatIcons({ t }: { t: Dictionary["common"] }) {
  const contact = await getContact();
  const icon = "grid size-12 place-items-center rounded-full text-white shadow-pop ring-1 ring-white/20 transition-transform hover:scale-105";
  if (!contact.telegramUrl && !contact.whatsappNumber) return null;
  return (
    <div className="float-lift fixed bottom-[calc(var(--action-bar-h)+env(safe-area-inset-bottom)+0.75rem)] right-4 z-40 flex flex-col gap-3 lg:bottom-6 lg:right-6">
      {contact.whatsappNumber && (
        <a href={whatsappLink(contact.whatsappNumber, t.whatsappGreeting)} target="_blank" rel="noopener noreferrer" aria-label={t.whatsapp} className={`float-later ${icon} bg-[#25D366]`}>
          <BrandIcon icon={siWhatsapp} className="size-6" />
        </a>
      )}
      {contact.telegramUrl && (
        <a href={contact.telegramUrl} target="_blank" rel="noopener noreferrer" aria-label={t.telegram} className={`${icon} bg-[#229ED9]`}>
          <BrandIcon icon={siTelegram} className="size-6" />
        </a>
      )}
    </div>
  );
}
