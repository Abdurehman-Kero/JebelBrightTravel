import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import logo from "@/assets/brand/logo.png";
import { agency } from "@/content/agency";
import { getDictionary } from "@/i18n/dictionaries";
import { getContact } from "@/lib/contact";
import { LetterheadBottom, LetterheadTop } from "@/components/brand/Letterhead";
import { ChatLinks } from "@/components/site/ChatLinks";
import { Accent } from "@/components/ui/Accent";
import { btn, flipRtl } from "@/components/ui/styles";

// Pages that are not built yet land here. Styled like the owner's letterhead, and offering help right away.
export default async function NotFound() {
  const { locale, t } = await getDictionary();
  const { mainPhone } = await getContact();
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-white">
      <LetterheadTop className={`pointer-events-none absolute end-0 top-0 h-auto w-[90%] sm:w-[60%] ${flipRtl}`} />
      <div className="page-container relative grid flex-1 place-items-center py-24">
        <div className="w-full max-w-lg text-center">
          <Link href={`/${locale}`} className="inline-block rounded-lg">
            <Image src={logo} alt={agency.name} sizes="200px" className="mx-auto h-28 w-auto" />
          </Link>
          <h1 className="mt-8 text-3xl font-bold text-navy">
            <Accent text={t.notFound.title} className="text-sky-600" />
          </h1>
          <p className="mt-3 text-lg text-ink-muted">{t.notFound.text}</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <a href={`tel:${mainPhone.tel}`} className={btn("primary")}>
              <Phone className="size-4" aria-hidden="true" />
              {t.common.callUs}
            </a>
            <Link href={`/${locale}`} className={btn("outline")}>{t.notFound.home}</Link>
          </div>
          <div className="mx-auto mt-6 max-w-xs text-start">
            <ChatLinks t={t.common} />
          </div>
        </div>
      </div>
      <LetterheadBottom className={`block h-24 w-full sm:h-36 ${flipRtl}`} />
    </main>
  );
}
