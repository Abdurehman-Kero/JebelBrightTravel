import type { ReactNode } from "react";

// The customers tab has two places: the page itself, and the window a customer opens in over the list (`@modal`).
export default function CustomersLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
