"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { initialsOf } from "@/i18n/format";
import { Avatar } from "@/components/ui/primitives";
import type { ChatLabels, ChatPerson } from "./types";

/** A modal the browser draws itself (the keyboard stays inside it, Escape closes it). It exists while it is rendered. */
function Modal({ title, busy, onClose, children }: { title: string; busy: boolean; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
  }, []);
  return (
    <dialog ref={dialog} aria-labelledby={titleId} onClose={onClose} onCancel={(event) => (event.preventDefault(), !busy && onClose())} className="m-auto w-[min(92vw,24rem)] rounded-2xl bg-white p-0 text-navy shadow-xl backdrop:bg-navy/50">
      <div className="p-5">
        <h2 id={titleId} className="text-lg font-bold">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}

type ConfirmProps = {
  t: ChatLabels;
  title: string;
  text: string;
  /** "Also delete for {name}": shown only where the person may take it away from the other side too. */
  also?: string;
  confirmLabel: string;
  onConfirm: (also: boolean) => Promise<boolean>;
  onClose: () => void;
};

/** "Delete this message?" and "Clear history?": what will happen, the Telegram checkbox for the other side, and a red button. */
export function ConfirmDialog({ t, title, text, also, confirmLabel, onConfirm, onClose }: ConfirmProps) {
  const [alsoThem, setAlsoThem] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function confirm() {
    setBusy(true);
    setFailed(false);
    if (await onConfirm(alsoThem)) return onClose();
    setBusy(false);
    setFailed(true);
  }
  return (
    <Modal title={title} busy={busy} onClose={onClose}>
      <p className="mt-2 text-ink-muted">{text}</p>
      {also && (
        <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 font-medium">
          <input type="checkbox" checked={alsoThem} onChange={(event) => setAlsoThem(event.target.checked)} className="size-5 shrink-0 accent-[var(--color-danger)]" />
          <span>{also}</span>
        </label>
      )}
      {failed && (
        <p role="alert" className="mt-3 rounded-lg bg-danger-50 px-3 py-2 text-sm font-medium text-danger">
          {t.actionFailed}
        </p>
      )}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" disabled={busy} onClick={onClose} className="min-h-11 rounded-full px-5 font-semibold text-sky-700 hover:bg-surface disabled:opacity-50">
          {t.cancel}
        </button>
        <button type="button" disabled={busy} onClick={() => void confirm()} className="min-h-11 rounded-full bg-danger px-5 font-semibold text-white hover:opacity-90 disabled:opacity-50">
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

/** "Forward to...": everyone on the list; picking one sends the copy and opens that conversation. */
export function ForwardDialog({ t, people, onPick, onClose }: { t: ChatLabels; people: ChatPerson[]; onPick: (id: string) => Promise<boolean>; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function pick(id: string) {
    setBusy(true);
    setFailed(false);
    if (await onPick(id)) return onClose();
    setBusy(false);
    setFailed(true);
  }
  return (
    <Modal title={t.forwardTitle} busy={busy} onClose={onClose}>
      {failed && (
        <p role="alert" className="mt-3 rounded-lg bg-danger-50 px-3 py-2 text-sm font-medium text-danger">
          {t.actionFailed}
        </p>
      )}
      <ul className="-mx-2 mt-3 max-h-[min(24rem,60dvh)] overflow-y-auto overscroll-contain">
        {people.map((person) => (
          <li key={person.id}>
            <button type="button" disabled={busy} onClick={() => void pick(person.id)} className="flex min-h-14 w-full items-center gap-3 rounded-xl px-2 text-start hover:bg-surface disabled:opacity-50">
              <Avatar size="md" initials={initialsOf(person.name)} />
              <span className="min-w-0">
                <span dir="auto" className="block truncate font-semibold">{person.name}</span>
                <span className="block truncate text-sm text-ink-muted">{t.roles[person.role]}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-end">
        <button type="button" disabled={busy} onClick={onClose} className="min-h-11 rounded-full px-5 font-semibold text-sky-700 hover:bg-surface disabled:opacity-50">
          {t.cancel}
        </button>
      </div>
    </Modal>
  );
}
