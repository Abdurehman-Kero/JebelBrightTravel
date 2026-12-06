"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RequestForm, type RequestFormProps } from "./RequestForm";

function Filled(props: RequestFormProps) {
  const query = useSearchParams().toString();
  // A new visit (another "Book" button, or the same one again) starts a fresh form; going back and forward keeps what was typed.
  const { bfcacheId } = useRouter();
  return <RequestForm key={`${bfcacheId}:${query}`} {...props} query={query} />;
}

/**
 * The request form with what the address asks for (?service=, ?details=) already filled in. The page itself stays static:
 * until the address is read in the browser, the same empty form stands in.
 */
export function RequestFromAddress(props: RequestFormProps) {
  return (
    <Suspense fallback={<RequestForm {...props} />}>
      <Filled {...props} />
    </Suspense>
  );
}
