"use client";

import type { ReactNode } from "react";
import { FormWindow } from "@/components/ui/FormWindow";
import type { WebsiteLabels } from "./types";

type Props<T> = {
  /** "add", the id of the item being edited, or null when nothing is open. */
  mode: string | null;
  items: T[];
  addTitle: string;
  /** What the item being edited is called, shown under "Edit". */
  nameOf: (item: T) => string;
  labels: WebsiteLabels;
  busy: boolean;
  onClose: () => void;
  /** The form: for a new item without `item`, otherwise filled with it. */
  children: (item: T | undefined) => ReactNode;
};

/** The window the form of a list's item opens in, for a new one and for editing. */
export function EditorWindow<T extends { id: string }>({ mode, items, addTitle, nameOf, labels, busy, onClose, children }: Props<T>) {
  if (mode === null) return null;
  const item = items.find((entry) => entry.id === mode);
  if (mode !== "add" && !item) return null;
  const c = labels.website.common;
  return (
    <FormWindow key={mode} title={item ? c.edit : addTitle} help={item ? nameOf(item) : undefined} closeLabel={c.cancel} busy={busy} onClose={onClose}>
      {children(item)}
    </FormWindow>
  );
}
