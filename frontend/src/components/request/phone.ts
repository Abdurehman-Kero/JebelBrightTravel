/** A phone number: an optional leading +, then 9 to 15 digits. Spaces, dashes, dots and brackets are ignored. */
export const isValidPhone = (value: string): boolean => /^\+?\d{9,15}$/.test(value.replace(/[\s\-().]/g, ""));
