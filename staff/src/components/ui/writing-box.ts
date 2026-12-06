/** Whether this is a box people write or choose in (where Escape should first only leave the box). */
export const isWritingBox = (element: EventTarget): element is HTMLElement => element instanceof HTMLElement && element.matches("textarea, select, input:not([type=checkbox], [type=radio], [type=file], [type=button], [type=submit])");
