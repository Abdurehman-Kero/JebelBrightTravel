"use client";

import { useEffect } from "react";

/**
 * One tiny listener for every menu built with <details data-popover>: closes it on a click outside, on choosing a
 * link inside it, or on Escape. The menus themselves work without JavaScript. (Same helper as the website.)
 */
export function PopoverBehavior() {
  useEffect(() => {
    const open = () => document.querySelectorAll<HTMLDetailsElement>("details[data-popover][open]");

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element;
      const link = target.closest("a");
      open().forEach((details) => {
        if (!details.contains(target) || (link && details.contains(link))) details.open = false;
      });
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      open().forEach((details) => {
        details.open = false;
        details.querySelector("summary")?.focus();
      });
    };

    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return null;
}
