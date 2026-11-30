import { Phone } from "lucide-react";
import { siTelegram, siWhatsapp } from "simple-icons";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { getContact, whatsappLink } from "@/lib/contact";
import { BrandIcon } from "@/components/ui/icons";

// The ways to reach the agency, used in every chat menu. A chat app the agency does not use (no phone is switched on for it in
// the Staff Portal) is left out.
export async function ChatLinks({ t, withCall = false }: { t: Dictionary["common"]; withCall?: boolean }) {
  const contact = await getContact();
  const row = "flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold text-navy hover:bg-surface";
  return (
    <ul className="grid gap-1">
      {contact.telegramUrl && (
        <li>
          <a href={contact.telegramUrl} target="_blank" rel="noopener noreferrer" className={row}>
            <span className="grid size-9 place-items-center rounded-full bg-[#229ED9] text-white">
              <BrandIcon icon={siTelegram} className="size-5" />
            </span>
            {t.telegram}
          </a>
        </li>
      )}
      {contact.whatsappNumber && (
        <li>
          <a href={whatsappLink(contact.whatsappNumber, t.whatsappGreeting)} target="_blank" rel="noopener noreferrer" className={row}>
            <span className="grid size-9 place-items-center rounded-full bg-[#25D366] text-white">
              <BrandIcon icon={siWhatsapp} className="size-5" />
            </span>
            {t.whatsapp}
          </a>
        </li>
      )}
      {withCall && (
        <li>
          <a href={`tel:${contact.mainPhone.tel}`} className={row}>
            <span className="grid size-9 place-items-center rounded-full bg-navy text-white">
              <Phone className="size-4.5" aria-hidden="true" />
            </span>
            <span dir="ltr">{contact.mainPhone.display}</span>
          </a>
        </li>
      )}
    </ul>
  );
}
