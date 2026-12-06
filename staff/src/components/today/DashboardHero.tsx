import Image from "next/image";
import skyline from "@/assets/skyline.png";

/**
 * The top of the Dashboard: the hello with the person's name, the large greeting, the date, a short wish and the skyline of the Haram
 * (the picture from the owner's design). On phones the wish and the picture sit under the greeting.
 */
export function DashboardHero({ hello, greeting, line, quote }: { hello: string; greeting: string; line: string; quote: string }) {
  return (
    <section className="grid grid-cols-1 gap-3 md:grid-cols-[auto_minmax(0,1fr)] md:items-end md:gap-6">
      <div className="min-w-0">
        <p className="flex items-center gap-2.5 text-[0.95rem] font-semibold text-night">
          <bdi className="relative pb-2 after:absolute after:bottom-0 after:start-0 after:h-1 after:w-11 after:rounded-full after:bg-royal">{hello}</bdi>
          <span aria-hidden="true" className="mb-2 h-1 w-7 rounded-full bg-royal/30" />
        </p>
        <h1 className="mt-2 text-[2.1rem] font-bold leading-[1.15] tracking-tight text-night sm:text-5xl 2xl:text-6xl">{greeting}</h1>
        <p className="mt-1.5 text-base text-ink-muted sm:text-lg 2xl:text-[1.4rem]">{line}</p>
      </div>
      <div className="flex min-w-0 items-end justify-end gap-3">
        <blockquote className="min-w-0 flex-1 self-center border-s-2 border-navy/25 py-1 ps-4 text-sm italic text-ink-muted md:hidden xl:block xl:max-w-60 xl:ps-5 xl:text-base [&:lang(am)]:not-italic [&:lang(ar)]:not-italic">
          {quote}
        </blockquote>
        <Image
          src={skyline}
          alt=""
          priority
          sizes="(min-width: 1536px) 480px, (min-width: 768px) 360px, 150px"
          className="pointer-events-none h-auto w-36 shrink-0 select-none md:w-full md:min-w-0 md:max-w-[22rem] md:shrink 2xl:max-w-[30rem]"
        />
      </div>
    </section>
  );
}
