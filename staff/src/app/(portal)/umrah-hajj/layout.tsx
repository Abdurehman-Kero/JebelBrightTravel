import type { ReactNode } from "react";

// The Umrah & Hajj tab has two places: the departures, and the window one departure opens in over them (`@modal`).
export default function UmrahHajjLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
