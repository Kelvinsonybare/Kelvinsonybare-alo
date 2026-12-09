export type Lang = "en" | "yo" | "ig" | "ha" | "pcm";

export const languages: { code: Lang; name: string; greeting: string }[] = [
  { code: "en", name: "English", greeting: "Good evening" },
  { code: "yo", name: "Yorùbá", greeting: "Ẹ kú alẹ́" },
  { code: "ig", name: "Igbo", greeting: "Mgbede ọma" },
  { code: "ha", name: "Hausa", greeting: "Barka da yamma" },
  { code: "pcm", name: "Nigerian Pidgin", greeting: "Good evening o" },
];

export interface Chapter {
  id: string;
  n: number;
  title: string;
  free: boolean;
  /** Full text, one string per paragraph. Present for folktales and sample openings. */
  paragraphs?: string[];
  /** Recorded length in seconds, once narration exists. */
  durationSec?: number;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  kind: "folktale" | "book";
  /** Folktales belong to the numbered Àlọ́ Folktales series. */
  series?: { name: string; number: number };
  coverKey: string;
  languages: Lang[];
  /** Who reads it. Undefined until a narrator records it. */
  narrator?: string;
  genre: string;
  description: string;
  pages?: number;
  /** Price in naira. Test build: purchases are simulated. */
  priceNaira?: number;
  /** True for invented titles used to fill the test catalogue. */
  sample: boolean;
  chapters: Chapter[];
}
