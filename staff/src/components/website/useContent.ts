"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { requestJson, websiteErrorMessage } from "@/components/auth/api";
import { moveWithin } from "./reorder";
import type { WebsiteLabels } from "./types";

/**
 * The list of one kind of website content and the four things staff do with it: add, change, delete, reorder. Each one calls
 * the Website API (`/api/staff/admin/website/<kind>`) and keeps the list in step with the answer, without reloading the screen.
 * Every call returns what it made (or null/false) and leaves a readable `error` for the screen to show.
 * `groupOf` is for a list that is ordered group by group (the FAQ, by topic): an item then moves up and down only among its group.
 */
export function useContent<T extends { id: string }>(initial: T[], kind: string, labels: WebsiteLabels, groupOf?: (item: T) => string) {
  const base = `/api/staff/admin/website/${kind}`;
  const [items, setItems] = useState(initial);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState<string | null>(null);
  const router = useRouter();

  async function run<R>(key: string, call: () => Promise<{ ok: true; data: R } | { ok: false; message: string }>): Promise<R | null> {
    if (busy) return null;
    setBusy(key);
    setError(undefined);
    const result = await call();
    setBusy(null);
    if (!result.ok) {
      setError(result.message);
      return null;
    }
    // The list here is already right; this reads the server's pages again (the counts on the Website screen behind the window).
    router.refresh();
    return result.data;
  }
  const answer = async <R,>(method: "POST" | "PATCH" | "DELETE", path: string, body?: unknown) => {
    const result = await requestJson<R>(method, path, body);
    return result.kind === "ok" ? ({ ok: true, data: result.data } as const) : ({ ok: false, message: websiteErrorMessage(result, labels) } as const);
  };

  return {
    items,
    error,
    busy,
    setError,
    create: (body: unknown) =>
      run("create", async () => {
        const result = await answer<T>("POST", base, body);
        if (result.ok) setItems((list) => [...list, result.data]);
        return result;
      }),
    /** `toEnd`: the API put the changed item at the end of its group (a question moved to another topic). */
    update: (id: string, body: unknown, toEnd = false) =>
      run(id, async () => {
        const result = await answer<T>("PATCH", `${base}/${id}`, body);
        if (result.ok) setItems((list) => (toEnd ? [...list.filter((item) => item.id !== id), result.data] : list.map((item) => (item.id === id ? result.data : item))));
        return result;
      }),
    /** Runs one of the item's own actions (`POST <kind>/<id>/<action>`, such as fetching a cover) and replaces the item with the answer. */
    act: (id: string, action: string) =>
      run(id, async () => {
        const result = await answer<T>("POST", `${base}/${id}/${action}`);
        if (result.ok) setItems((list) => list.map((item) => (item.id === id ? result.data : item)));
        return result;
      }),
    remove: (id: string) =>
      run(id, async () => {
        const result = await answer<null>("DELETE", `${base}/${id}`);
        if (result.ok) setItems((list) => list.filter((item) => item.id !== id));
        return result;
      }).then((data) => data !== null || !error),
    /** Moves the item one place up or down (among its group, if the list has groups) and saves the new order. */
    move: (id: string, direction: -1 | 1) => {
      const moved = moveWithin(items, id, direction, groupOf);
      if (!moved) return Promise.resolve(null);
      const before = items;
      setItems(moved.next);
      return run("move", async () => {
        const result = await answer<null>("POST", `${base}/reorder`, { ids: moved.ids });
        if (!result.ok) setItems(before);
        return result;
      });
    },
  };
}
