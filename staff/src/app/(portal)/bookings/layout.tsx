import type { ReactNode } from "react";

// The bookings tab has two places: the page itself, and the window a booking opens in over the list (`@modal`).
export default function BookingsLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
