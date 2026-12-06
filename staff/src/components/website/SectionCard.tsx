import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

type Props = { href: string; Icon: LucideIcon; title: string; text: string; /** "3 on the website, 4 in all"; left out for content that is not a list. */ counts: string | null };

/** One kind of website content on the Website screen (the owner's design): its icon, what it is, how much of it is live, and the way in. */
export function SectionCard({ href, Icon, title, text, counts }: Props) {
  return (
    <Link href={href} scroll={false} className="group relative flex h-full gap-4 rounded-[1.25rem] bg-white p-4 shadow-card ring-1 ring-line transition-shadow hover:shadow-pop hover:ring-royal/40 sm:min-h-40 sm:p-5 xl:gap-8">
      <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-blue-100/60 text-royal xl:size-[4.125rem]">
        <Icon className="size-7 xl:size-8.5" aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col pt-2.5 xl:pt-3">
        <h2 className="pe-11 text-lg font-bold leading-snug text-night xl:text-[1.2rem]">{title}</h2>
        <span className="mt-1.5 block pe-6 text-[0.95rem] leading-snug text-night-soft xl:pe-12">{text}</span>
        {counts && (
          <span className="mt-auto flex items-start gap-2 pt-3 text-[0.95rem] font-semibold text-royal">
            <ArrowRight className="mt-1 size-4 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
            {counts}
          </span>
        )}
      </span>
      <span aria-hidden="true" className="absolute end-4 top-5 grid size-9 place-items-center rounded-full bg-blue-50 text-night transition-colors group-hover:bg-night-btn group-hover:text-white">
        <ArrowRight className="size-4.5 rtl:-scale-x-100" />
      </span>
    </Link>
  );
}
