import Image from "next/image";
import type { ReactNode } from "react";
import plane from "@/assets/settings-plane.jpg";

/**
 * The top of Settings (the owner's design): a small label, the large title, a line of help and the main button, with an
 * airplane in the sky on the far side (the picture is cut from the owner's design). The sky fades into the page on its
 * inner edge, and the whole picture turns around in Arabic so the plane still flies out of the text. Phones keep only the text.
 */
export function StaffBanner({ eyebrow, title, subtitle, children }: { eyebrow: string; title: string; subtitle: string; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl bg-[linear-gradient(100deg,#ffffff_0%,#f5f8fe_45%,#eaf2fe_100%)] shadow-card ring-1 ring-line rtl:bg-[linear-gradient(260deg,#ffffff_0%,#f5f8fe_45%,#eaf2fe_100%)]">
      <div className="relative z-10 grid grid-cols-1 justify-items-start gap-3.5 px-5 py-6 sm:max-w-[64%] sm:px-8 sm:py-8 lg:max-w-[58%] lg:gap-4 lg:px-10 lg:py-10">
        <p className="rounded-full bg-sky-100 px-3.5 py-1 text-sm font-semibold text-night">{eyebrow}</p>
        <h1 className="text-[2.1rem] font-bold leading-[1.15] tracking-tight text-night sm:text-5xl">{title}</h1>
        <p className="max-w-[42rem] text-pretty text-base leading-relaxed text-night/80 sm:text-lg">{subtitle}</p>
        {children && <div className="mt-2 w-full sm:w-auto">{children}</div>}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 end-0 -z-10 hidden w-[46%] [mask-image:linear-gradient(to_right,transparent,#000_30%)] sm:block rtl:[mask-image:linear-gradient(to_left,transparent,#000_30%)]"
      >
        <Image src={plane} alt="" fill priority sizes="(min-width: 1024px) 500px, 300px" className="select-none object-cover object-[62%_50%] rtl:-scale-x-100" />
      </div>
    </section>
  );
}
