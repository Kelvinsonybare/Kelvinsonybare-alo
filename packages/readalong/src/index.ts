import { sentences as splitSentences } from "@alo/catalogue";

/**
 * Read-along timing: when each sentence and word is spoken. With recorded
 * narration this comes from aligning the audio to the text; until then
 * `estimateTiming` produces a natural storytelling pace so the experience can
 * be tested. The UI drives both the same way: give it a time, get back the
 * sentence and word to highlight.
 */

export interface WordTiming { text: string; start: number; end: number }
export interface SentenceTiming {
  /** Paragraph index within the chapter, and sentence index within that paragraph. */
  paragraph: number;
  index: number;
  text: string;
  start: number;
  end: number;
  words: WordTiming[];
}
export interface ChapterTiming {
  chapterId: string;
  /** Total length in milliseconds. */
  duration: number;
  sentences: SentenceTiming[];
  /** "aligned" once real narration has been aligned to the text. */
  source: "estimate" | "aligned";
}

/** Words as the reader shows them: split on spaces, punctuation stays attached. */
export const tokenize = (sentence: string) => sentence.split(/\s+/).filter(Boolean);

export interface Pace {
  /** Words a minute. Bedtime storytelling sits around 130–150. */
  wpm: number;
  commaPause: number;
  sentencePause: number;
  paragraphPause: number;
}
export const storytellingPace: Pace = { wpm: 140, commaPause: 220, sentencePause: 520, paragraphPause: 900 };

/** Rough spoken weight of a word: longer words take longer, within limits. */
const weight = (w: string) => {
  const letters = w.replace(/[^\p{L}\p{N}]/gu, "").length || 1;
  return Math.min(1.8, Math.max(0.55, 0.5 + letters / 9));
};

export function estimateTiming(chapterId: string, paragraphs: string[], pace: Pace = storytellingPace): ChapterTiming {
  const base = 60000 / pace.wpm;
  const out: SentenceTiming[] = [];
  let t = 0;
  paragraphs.forEach((para, pi) => {
    splitSentences(para).forEach((text, si) => {
      const start = t;
      const words: WordTiming[] = tokenize(text).map((w) => {
        const d = Math.round(base * weight(w));
        const wt = { text: w, start: t, end: t + d };
        t += d + (/[,;:—–]$/.test(w) ? pace.commaPause : 0);
        return wt;
      });
      out.push({ paragraph: pi, index: si, text, start, end: t, words });
      t += pace.sentencePause;
    });
    t += pace.paragraphPause - pace.sentencePause;
  });
  return { chapterId, duration: Math.max(0, t - pace.paragraphPause + pace.sentencePause), sentences: out, source: "estimate" };
}

export interface Position { sentence: number; word: number }

/**
 * Which sentence and word are being spoken at `ms`. In a pause between words,
 * the last spoken word stays underlined; between sentences, the next sentence
 * is not lit until it starts. Before the start: sentence -1.
 */
export function locate(timing: ChapterTiming, ms: number): Position {
  const s = timing.sentences;
  let lo = 0, hi = s.length - 1, found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (s[mid].start <= ms) { found = mid; lo = mid + 1; } else hi = mid - 1;
  }
  if (found < 0) return { sentence: -1, word: -1 };
  const words = s[found].words;
  let w = -1;
  for (let i = 0; i < words.length && words[i].start <= ms; i++) w = i;
  return { sentence: found, word: w };
}

/** Start time of a sentence, for tapping a sentence or skipping back and forward. */
export const sentenceStart = (timing: ChapterTiming, sentence: number) =>
  timing.sentences[Math.max(0, Math.min(sentence, timing.sentences.length - 1))]?.start ?? 0;

/** The sentence containing a paragraph's first sentence, for resuming from a saved paragraph. */
export const firstSentenceOf = (timing: ChapterTiming, paragraph: number) =>
  Math.max(0, timing.sentences.findIndex((s) => s.paragraph === paragraph));

/** "1:05" style clock. */
export const clock = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
