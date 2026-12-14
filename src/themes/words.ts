/** Small helpers for writing theme text. */

/** "an" before numbers that are spoken starting with a vowel (8, 11, 18, 80…), otherwise "a". */
export function articleFor(number: number): 'a' | 'an' {
  const digits = String(number);
  return digits.startsWith('8') || digits === '11' || digits === '18' ? 'an' : 'a';
}

/** `count` followed by the right form of the noun: "1 passage", "2 passages". */
export function counted(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** "north", "north and south", "north, south and west". */
export function listed(items: readonly string[]): string {
  return items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}
