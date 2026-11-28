// Shapes traced from the owner's letterhead (docs/brand/reference/letterhead.jpg): exact geometry and colors
// (navy #1F2F63, sky #16AADA, darker sky #1791B6). Used on the footer, the trip-videos and contact sections, and card headers.
// Generated from the original artwork (potrace, then corner points kept within 1 unit of the traced outline);
// do not hand-edit the path data.

type Props = { className?: string };

/** The letterhead's top-right corner. Keeps its proportions; anchor it to the top-right (top-left in RTL). */
export function LetterheadTop({ className }: Props) {
  return (
    <svg viewBox="0 0 1551 317" preserveAspectRatio="xMaxYMin meet" aria-hidden="true" focusable="false" className={className}>
      <path fill="#16AADA" stroke="#16AADA" strokeWidth={3} strokeLinejoin="round" d="M 912.3 0 L 273.5 0.1 785.8 232.8 1551 87 1551 0 912.3 0" />
      <path fill="#1F2F63" stroke="#1F2F63" strokeWidth={3} strokeLinejoin="round" d="M 136.4 0.1 L 1.5 0.2 490.9 99.4 271.4 0 136.4 0.1 M 1550.3 87.1 L 972 197.4 973.5 198.8 1551 316 1550.3 87.1" />
    </svg>
  );
}

/** The letterhead's bottom band. Stretches to the full width; set its height with a class. */
export function LetterheadBottom({ className }: Props) {
  return (
    <svg viewBox="0 0 2556 550" preserveAspectRatio="none" aria-hidden="true" focusable="false" className={className}>
      <path fill="#1791B6" stroke="#1791B6" strokeWidth={3} strokeLinejoin="round" d="M 3.7 1.5 L 0 0 0.5 204.4 357.5 305.2 361.5 308.4 156 66.9 157.3 64.7 155.2 66 154.5 64.3 3.7 1.5 M 2549.5 376.2 L 1067.5 506.3 1222.3 550 1705.5 550 2552.5 376.2 2549.5 376.2" />
      <path fill="#16AADA" stroke="#16AADA" strokeWidth={3} strokeLinejoin="round" d="M 158.5 66.5 L 154.6 64.8 566.2 549.9 2554.5 375.2 736.2 307 158.5 66.5" />
      <path fill="#1F2F63" stroke="#1F2F63" strokeWidth={3} strokeLinejoin="round" d="M 8.3 206.5 L 0 204.2 0 550 565.1 550 358.4 305.6 8.3 206.5 M 2554.3 376.1 L 1707.5 549.8 2556 550 2556 376 2554.3 376.1 M 1068 506.6 L 574.5 549.7 1221.5 549.8 1068 506.6" />
    </svg>
  );
}
