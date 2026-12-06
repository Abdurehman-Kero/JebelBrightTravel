import { LoaderCircle } from "lucide-react";

/** What a record's window shows while the record is being read. */
export function WindowLoading() {
  return (
    <div className="grid min-h-40 place-items-center">
      <LoaderCircle className="size-8 animate-spin text-royal" aria-hidden="true" />
    </div>
  );
}
