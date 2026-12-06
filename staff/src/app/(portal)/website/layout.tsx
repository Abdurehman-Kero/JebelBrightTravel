import type { ReactNode } from "react";

// The Website tab has two places: the page itself, and the window one kind of content opens in over it (`@modal`).
export default function WebsiteLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
