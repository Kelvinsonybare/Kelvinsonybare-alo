import { test } from "node:test";
import assert from "node:assert/strict";
import { folktales, sentences } from "@alo/catalogue";
import { clock, estimateTiming, firstSentenceOf, locate, sentenceStart, tokenize } from "./index";

const ch = folktales[0].chapters[0];
const timing = estimateTiming(ch.id, ch.paragraphs!);

test("every sentence and word of the chapter is timed, in order", () => {
  const expected = ch.paragraphs!.flatMap((p) => sentences(p));
  assert.deepEqual(timing.sentences.map((s) => s.text), expected);
  let last = -1;
  for (const s of timing.sentences) for (const w of s.words) { assert.ok(w.start > last); assert.ok(w.end > w.start); last = w.start; }
  assert.equal(timing.sentences[0].words.length, tokenize(expected[0]).length);
});

test("pace is a believable storytelling pace", () => {
  const words = timing.sentences.reduce((n, s) => n + s.words.length, 0);
  const wpm = words / (timing.duration / 60000);
  assert.ok(wpm > 95 && wpm < 150, `wpm ${wpm.toFixed(0)}`);
});

test("locate finds the sentence and word being spoken", () => {
  const s2 = timing.sentences[2];
  const w1 = s2.words[1];
  assert.deepEqual(locate(timing, w1.start + 1), { sentence: 2, word: 1 });
  assert.deepEqual(locate(timing, -5), { sentence: -1, word: -1 });
  assert.equal(locate(timing, timing.duration + 1000).sentence, timing.sentences.length - 1);
});

test("in the pause after a sentence, the next one isn't lit early", () => {
  const s0 = timing.sentences[0];
  assert.equal(locate(timing, s0.end + 10).sentence, 0);
});

test("seeking helpers", () => {
  assert.equal(sentenceStart(timing, 3), timing.sentences[3].start);
  assert.equal(sentenceStart(timing, 999), timing.sentences.at(-1)!.start);
  assert.equal(timing.sentences[firstSentenceOf(timing, 2)].paragraph, 2);
  assert.equal(clock(65000), "1:05");
});
