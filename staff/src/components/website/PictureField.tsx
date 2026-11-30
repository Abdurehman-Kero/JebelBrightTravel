"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle } from "lucide-react";
import { uploadPicture, websiteErrorMessage } from "@/components/auth/api";
import { buttonOutline } from "@/components/staff/styles";
import { pictureUrl, type Img, type WebsiteLabels } from "./types";

/**
 * Choosing a picture: it is uploaded at once (the API checks it, removes its metadata, resizes it to at most 2000 px and
 * keeps it on our own server) and the field then holds its id. Works with the phone's camera and gallery.
 */
export function PictureField({ label, help, image, onChange, labels, error }: { label: string; help?: string; image: Img | null; onChange: (image: Img) => void; labels: WebsiteLabels; error?: string }) {
  const c = labels.website.common;
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();

  async function pick(file: File | undefined) {
    if (!file || busy) return;
    setBusy(true);
    setProblem(undefined);
    const result = await uploadPicture(file);
    setBusy(false);
    if (input.current) input.current.value = "";
    if (result.kind !== "ok") return setProblem(websiteErrorMessage(result, labels));
    onChange(result.data);
  }

  const shown = problem ?? error;
  return (
    <div>
      <p className="text-sm font-semibold text-navy">{label}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-3">
        <div className="grid grid-cols-1 size-24 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface ring-1 ring-line">
          {image ? <Image src={pictureUrl(image.key)} alt="" width={96} height={96} unoptimized className="size-full object-cover" /> : <ImagePlus className="size-7 text-ink-muted" aria-hidden="true" />}
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className={buttonOutline}>
            {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <ImagePlus className="size-4" aria-hidden="true" />}
            {busy ? c.uploading : image ? c.changePhoto : c.choosePhoto}
          </button>
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" tabIndex={-1} aria-label={label} onChange={(event) => void pick(event.target.files?.[0])} />
        </div>
      </div>
      <p className="mt-1.5 text-sm text-ink-muted">{help ?? c.photoHelp}</p>
      {shown && (
        <p role="alert" className="mt-1.5 text-sm font-medium text-danger">
          {shown}
        </p>
      )}
    </div>
  );
}
