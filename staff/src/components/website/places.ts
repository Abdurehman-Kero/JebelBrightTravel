/** The lines of the places text box as the list the API wants: trimmed, no empty line. (The API drops repeats and keeps the order.) */
export const placesFromText = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
