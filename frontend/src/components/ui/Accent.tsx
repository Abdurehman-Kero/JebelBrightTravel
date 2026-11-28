// Two-tone headings, as on the owner's brochures and cards ("Why *work with us*").
// In dictionaries the accented words are wrapped in asterisks: "See our *trips*".
// Accent colors follow the readability rules: sky-600 on light backgrounds (large text only), sky on navy.

export function Accent({ text, className }: { text: string; className: string }) {
  const parts = text.split(/\*(.+?)\*/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className={className}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** The same text without accent markers (for metadata, alt text, aria labels). */
export const plain = (text: string) => text.replace(/\*/g, "");
