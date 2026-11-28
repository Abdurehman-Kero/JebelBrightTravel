import { Phone } from "lucide-react";
import { siTelegram, siWhatsapp } from "simple-icons";
import { agency } from "@/content/agency";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { BrandIcon } from "@/components/ui/icons";

// The three ways to reach the agency, used in every chat menu.
export function ChatLinks({ t, withCall = false }: { t: Dictionary["common"]; withCall?: boolean }) {
  const row = "flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold text-navy hover:bg-surface";
  return (
    <ul className="grid gap-1">
      <li>
        <a href={agency.telegramUrl} target="_blank" rel="noopener noreferrer" className={row}>
          <span className="grid size-9 place-items-center rounded-full bg-[#229ED9] text-white">
            <BrandIcon icon={siTelegram} className="size-5" />
          </span>
          {t.telegram}
        </a>
      </li>
      <li>
        <a href={agency.whatsappUrl(t.whatsappGreeting)} target="_blank" rel="noopener noreferrer" className={row}>
          <span className="grid size-9 place-items-center rounded-full bg-[#25D366] text-white">
            <BrandIcon icon={siWhatsapp} className="size-5" />
          </span>
          {t.whatsapp}
        </a>
      </li>
      {withCall && (
        <li>
          <a href={`tel:${agency.mainPhone.tel}`} className={row}>
            <span className="grid size-9 place-items-center rounded-full bg-navy text-white">
              <Phone className="size-4.5" aria-hidden="true" />
            </span>
            <span dir="ltr">{agency.mainPhone.display}</span>
          </a>
        </li>
      )}
    </ul>
  );
}
