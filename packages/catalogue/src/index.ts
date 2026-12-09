import { books } from "./books";
import { folktales } from "./folktales";
import type { Book, Chapter } from "./types";

export * from "./types";
export { books, folktales };

export const catalogue: Book[] = [...folktales, ...books];

export const getBook = (id: string) => catalogue.find((b) => b.id === id);

const words = (c: Chapter) => (c.paragraphs ?? []).join(" ").split(/\s+/).filter(Boolean).length;

/** Estimated listening time at an unhurried storytelling pace (~140 words a minute). */
export function estimatedMinutes(book: Book): number | undefined {
  const known = book.chapters.reduce((s, c) => s + (c.durationSec ?? 0), 0);
  if (known) return Math.round(known / 60);
  if (book.kind !== "folktale") return undefined;
  const w = book.chapters.reduce((s, c) => s + words(c), 0);
  return Math.max(1, Math.round(w / 140));
}

/**
 * Split a paragraph into sentences for read-along highlighting. A sentence ends
 * at . ! or ? (plus any closing quote) only when the next word starts a new
 * sentence, so “You?” laughed the hawk stays one sentence.
 */
export function sentences(paragraph: string): string[] {
  const out: string[] = [];
  const end = /[.!?]+[”’"']*(\s+|$)/g;
  let start = 0;
  let m: RegExpExecArray | null;
  while ((m = end.exec(paragraph))) {
    const stop = m.index + m[0].length;
    const next = paragraph.charAt(stop);
    if (stop >= paragraph.length || /[\p{Lu}“‘"]/u.test(next)) {
      out.push(paragraph.slice(start, stop).trim());
      start = stop;
    }
  }
  if (start < paragraph.length) out.push(paragraph.slice(start).trim());
  return out.filter(Boolean);
}
