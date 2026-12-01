"use client";

import { useEffect, useRef } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { flipRtl } from "@/components/ui/styles";

type Props = {
  image: StaticImageData;
  title: string;
  /** Where the poster's own button goes (the request form, or the link staff saved). */
  href: string;
  labels: { open: string; close: string; cta: string };
};

/**
 * One announcement poster: a small picture in the sliding row that opens the whole poster full screen (a native
 * <dialog>: the page behind cannot be used, Esc and the X close it). Tapping the dark area closes it too. The big picture
 * is lazy: nothing more is downloaded until the poster is opened. The poster's own button (ask about it) sits under it.
 * The dialog closes itself when that button is tapped and whenever the page it belongs to is left or hidden (Next.js keeps visited
 * pages alive in the background): an open modal dialog locks the page's scrolling (see `html:has(dialog.poster-viewer[open])` in
 * globals.css), so one left open behind the next page would make that page impossible to scroll.
 */
export function PosterViewer({ image, title, href, labels }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const outside = /^https?:\/\//i.test(href);
  useEffect(() => {
    const node = dialog.current;
    return () => node?.close();
  }, []);
  const closeOnBackdrop = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) dialog.current?.close();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        aria-label={labels.open}
        className="group relative block h-[19rem] overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-pop hover:ring-sky sm:h-[23rem] lg:h-[26rem]"
      >
        <Image src={image} alt="" sizes="(min-width: 1024px) 360px, 300px" className="h-full w-auto max-w-none" />
      </button>

      <dialog ref={dialog} aria-label={title} onClick={closeOnBackdrop} className="poster-viewer">
        <div onClick={closeOnBackdrop} className="flex h-dvh w-dvw flex-col items-center justify-center gap-3 p-3 sm:p-6">
          <form method="dialog" className="absolute end-3 top-3 z-10 sm:end-5 sm:top-5">
            <button type="submit" aria-label={labels.close} className="grid size-10 place-items-center rounded-full bg-white text-navy shadow-pop hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-sky">
              <X className="size-5" aria-hidden="true" />
            </button>
          </form>
          {/* As large as the screen allows (never taller than 80% of it, never wider than 44rem), whatever shape the poster has. */}
          <div className="w-full" style={{ maxWidth: `min(100%, ${((image.width / image.height) * 80).toFixed(2)}dvh, 44rem)` }}>
            <Image src={image} alt={title} sizes="(min-width: 704px) 704px, 100vw" loading="lazy" className="h-auto w-full rounded-xl shadow-pop" />
          </div>
          <Link
            href={href}
            onClick={() => dialog.current?.close()}
            {...(outside ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-sky px-5 text-sm font-semibold text-navy shadow-pop hover:bg-sky-300"
          >
            {labels.cta}
            <ArrowRight className={`size-4 ${flipRtl}`} aria-hidden="true" />
          </Link>
        </div>
      </dialog>
    </>
  );
}
