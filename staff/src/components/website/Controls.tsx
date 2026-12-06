"use client";

import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Card } from "@/components/ui/primitives";
import { buttonDanger, buttonOutline, buttonPrimary, buttonQuiet } from "@/components/staff/styles";
import { windowFooter } from "@/components/ui/FormWindow";
import { fmt } from "@/i18n/format";
import type { WebsiteLabels } from "./types";

/** The title of a screen's list, the count, and the button that opens the form for a new item. */
export function ListHeader({ title, count, onAdd, addLabel }: { title: string; count: number; onAdd: () => void; addLabel: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold text-navy">
        {title} <span className="font-medium text-ink-muted">({count})</span>
      </h2>
      <button type="button" aria-haspopup="dialog" onClick={onAdd} className={buttonPrimary}>
        <Plus className="size-5" aria-hidden="true" />
        {addLabel}
      </button>
    </div>
  );
}

export function PublishChip({ published, labels }: { published: boolean; labels: WebsiteLabels }) {
  const c = labels.website.common;
  return <Chip tone={published ? "success" : "neutral"}>{published ? c.published : c.draft}</Chip>;
}

/** One item of a list: a picture, a title, small status chips, and the actions that go with it. */
export function ItemCard({ thumb, title, lines = [], chips, actions }: { thumb?: ReactNode; title: string; lines?: string[]; chips?: ReactNode; actions: ReactNode }) {
  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        {thumb}
        <div className="min-w-0 flex-1">
          {/* The words are what staff typed for the website (often English inside an Arabic screen): they set their own direction. */}
          <p dir="auto" className="break-words font-semibold text-navy">{title}</p>
          {lines.map((line) => (
            <p key={line} dir="auto" className="break-words text-sm text-ink-muted">
              {line}
            </p>
          ))}
          {chips && <div className="mt-2 flex flex-wrap items-center gap-2">{chips}</div>}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">{actions}</div>
    </Card>
  );
}

/** Edit, show/hide, up, down and delete: the same on every kind of content. */
export function ItemActions({
  labels,
  name,
  published,
  busy,
  index,
  count,
  onEdit,
  onPublish,
  onMove,
  onDelete,
}: {
  labels: WebsiteLabels;
  name: string;
  /** Left out for content that has its own status (announcements). */
  published?: boolean;
  busy: boolean;
  index: number;
  count: number;
  onEdit: () => void;
  onPublish?: () => void;
  /** Left out for content that is not ordered by hand. */
  onMove?: (direction: -1 | 1) => void;
  onDelete: () => void;
}) {
  const c = labels.website.common;
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={onEdit} disabled={busy} className={buttonOutline}>
        {c.edit}
      </button>
      {onPublish && (
        <button type="button" onClick={onPublish} disabled={busy} className={buttonOutline}>
          {published ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
          {published ? c.hide : c.publish}
        </button>
      )}
      {onMove && (
        <>
          <button type="button" onClick={() => onMove(-1)} disabled={busy || index === 0} aria-label={c.moveUp} title={c.moveUp} className={buttonQuiet}>
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => onMove(1)} disabled={busy || index === count - 1} aria-label={c.moveDown} title={c.moveDown} className={buttonQuiet}>
            <ArrowDown className="size-4" aria-hidden="true" />
          </button>
        </>
      )}
      <button
        type="button"
        onClick={() => {
          if (window.confirm(fmt(c.confirmDelete, { name }))) onDelete();
        }}
        disabled={busy}
        className={buttonDanger}
      >
        <Trash2 className="size-4" aria-hidden="true" />
        {c.delete}
      </button>
    </>
  );
}

/** Save and cancel at the bottom of a form in a window, with the error of the last try. */
export function FormFooter({ busy, error, onCancel, labels, submitLabel }: { busy: boolean; error?: string; onCancel: () => void; labels: WebsiteLabels; submitLabel?: string }) {
  const c = labels.website.common;
  return (
    <div className={`grid grid-cols-1 gap-3 ${windowFooter}`}>
      {error && (
        <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className={buttonPrimary}>
          {busy && <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />}
          {busy ? c.saving : (submitLabel ?? c.save)}
        </button>
        <button type="button" onClick={onCancel} disabled={busy} className={buttonQuiet}>
          {c.cancel}
        </button>
      </div>
    </div>
  );
}

/** A problem that is not tied to one form (a failed delete or move). */
export function ListError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="rounded-xl bg-danger-50 px-4 py-3 text-sm font-medium text-danger">
      {message}
    </p>
  ) : null;
}
