"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getBook } from "@alo/catalogue";
import { clock, estimateTiming, firstSentenceOf, locate, sentenceStart, tokenize } from "@alo/readalong";
import { Icon } from "@/components/Brand";
import { Marked } from "@/components/Marked";
import { usePrefs } from "@/lib/prefs";

const SPEEDS = [0.75, 1, 1.25, 1.5];

/**
 * The reading view. "Read along" lights the sentence being told and underlines
 * the word. Until narration is recorded it runs silently at a storytelling pace
 * (a preview); with audio, the same engine follows the recording.
 */
export function Reader({ bookId, chapterId }: { bookId: string; chapterId: string }) {
  const router = useRouter();
  const book = getBook(bookId)!;
  const i = book.chapters.findIndex((c) => c.id === chapterId);
  const ch = book.chapters[i];
  const prev = book.chapters[i - 1];
  const next = book.chapters[i + 1]?.paragraphs ? book.chapters[i + 1] : undefined;
  const isLast = !next && book.kind === "folktale";
  const { prefs, saveProgress } = usePrefs();
  const saved = prefs?.progress[bookId];

  const timing = useMemo(() => estimateTiming(ch.id, ch.paragraphs!), [ch]);
  const [along, setAlong] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [t, setT] = useState(0);
  const pos = locate(timing, t);
  const ended = t >= timing.duration;

  // Open in read-along mode if that's how this book was last read; resume at the saved paragraph.
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !prefs) return;
    started.current = true;
    const same = saved?.chapterId === chapterId;
    if (same && saved.mode === "readalong") setAlong(true);
    if (same && saved.paragraph > 0) {
      setT(sentenceStart(timing, firstSentenceOf(timing, saved.paragraph)));
      requestAnimationFrame(() => document.getElementById(`p-${saved.paragraph}`)?.scrollIntoView({ block: "start" }));
    }
  }, [prefs, saved, chapterId, timing]);

  // Save the position whenever the paragraph or mode changes.
  const paragraph = along ? Math.max(0, timing.sentences[pos.sentence]?.paragraph ?? 0) : null;
  const [readPara, setReadPara] = useState(0);
  const para = paragraph ?? readPara;
  useEffect(() => {
    if (!started.current) return;
    saveProgress({ bookId, chapterId, paragraph: para, mode: along ? "readalong" : "read" });
  }, [bookId, chapterId, para, along, saveProgress]);

  // While reading normally, the paragraph nearest the top of the screen is "where you are".
  const articleRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (along) return;
    const els = [...(articleRef.current?.querySelectorAll<HTMLElement>("[data-p]") ?? [])];
    const io = new IntersectionObserver((entries) => {
      const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (top) setReadPara(Number((top.target as HTMLElement).dataset.p));
    }, { rootMargin: "-20% 0px -60% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [along]);

  // The clock: advances while playing, at the chosen speed.
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      setT((x) => Math.min(timing.duration, x + (now - last) * speed));
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, timing.duration]);
  useEffect(() => { if (ended) setPlaying(false); }, [ended]);

  // Keep the spoken sentence in view, without yanking the page if it's already visible.
  useEffect(() => {
    if (!along || pos.sentence < 0) return;
    const el = document.getElementById(`s-${pos.sentence}`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 80 || r.bottom > window.innerHeight - 170) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }
  }, [along, pos.sentence]);

  const jump = useCallback((s: number) => setT(sentenceStart(timing, s) + 1), [timing]);
  const finish = () => saveProgress({ bookId, chapterId, paragraph: 0, mode: along ? "readalong" : "read", status: "finished" });

  // Keyboard: space plays/pauses in read-along mode, arrows move by sentence.
  useEffect(() => {
    if (!along) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea,button,a")) return;
      if (e.key === " ") { e.preventDefault(); setPlaying((p) => !p); }
      if (e.key === "ArrowRight") jump(pos.sentence + 1);
      if (e.key === "ArrowLeft") jump(Math.max(0, pos.sentence - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [along, jump, pos.sentence]);

  let sIndex = 0;
  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-2 border-b border-hair bg-paper/95 px-2 backdrop-blur">
        <Link href={`/book/${bookId}`} aria-label="Close and go back to the book" className="grid size-11 place-items-center text-clay"><Icon name="chevD" size={24} /></Link>
        <p className="min-w-0 flex-1 truncate text-center text-[13px] font-medium text-ink-3"><Marked text={book.title} /></p>
        <button type="button" aria-pressed={along} onClick={() => { setAlong((a) => !a); setPlaying(false); }}
          className={`flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold ${along ? "bg-moon-hl text-ink" : "text-clay"}`}>
          <Icon name="text" size={17} />Read along
        </button>
      </header>

      <main id="main">
        <article ref={articleRef} className={`mx-auto max-w-[34em] px-5 pt-10 ${along ? "pb-56" : "pb-24"}`}>
          <p className="text-[12px] font-semibold tracking-[0.08em] text-ink-3">{book.kind === "folktale" ? "PART" : "CHAPTER"} {ch.n}</p>
          <h1 className="mt-1 font-serif text-[28px] font-semibold tracking-[-0.01em]">{ch.title}</h1>
          <div className="mt-6 space-y-5 font-serif text-[20px] leading-[1.6] text-ink">
            {ch.paragraphs!.map((p, k) => (
              <p key={k} id={`p-${k}`} data-p={k} className="scroll-mt-24">
                {!along ? <Marked text={p} serif /> : timing.sentences.filter((s) => s.paragraph === k).map((s) => {
                  const si = sIndex++;
                  const lit = si === pos.sentence;
                  return (
                    <span key={si}>
                      <span id={`s-${si}`} onClick={() => jump(si)} className={`cursor-pointer rounded-[3px] ${lit ? "ra-sentence" : "hover:bg-fill"}`}>
                        {tokenize(s.text).map((w, wi) => (
                          <span key={wi}>{wi > 0 && " "}<span className={lit && wi === pos.word ? "ra-word" : undefined}><Marked text={w} serif /></span></span>
                        ))}
                      </span>{" "}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>
          <nav aria-label="Chapters" className="mt-12 flex justify-between gap-4 border-t border-hair pt-5 text-[15px] font-medium">
            {prev?.paragraphs ? <Link href={`/read/${bookId}/${prev.id}`} className="text-clay">← {prev.title}</Link> : <span />}
            {next ? <Link href={`/read/${bookId}/${next.id}`} className="text-right text-clay">{next.title} →</Link>
              : isLast ? <button type="button" onClick={() => { finish(); router.push(`/book/${bookId}`); }} className="text-right text-clay">The end · mark as finished</button>
              : <Link href={`/book/${bookId}`} className="text-right text-clay">End of sample</Link>}
          </nav>
        </article>
      </main>

      {along && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-hair bg-card/95 px-4 pb-[max(env(safe-area-inset-bottom),14px)] pt-3 backdrop-blur" role="region" aria-label="Read along controls">
          <div className="mx-auto max-w-[34em]">
            <input type="range" min={0} max={timing.duration} step={100} value={Math.min(t, timing.duration)} onChange={(e) => setT(Number(e.target.value))}
              aria-label="Position in this part" aria-valuetext={`${clock(t)} of ${clock(timing.duration)}`} className="w-full accent-[var(--clay)]" />
            <div className="flex justify-between text-[11.5px] text-ink-3"><span>{clock(t)}</span><span>Preview · no sound yet</span><span>−{clock(timing.duration - t)}</span></div>
            <div className="mt-2 flex items-center justify-between">
              <button type="button" onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])} className="w-16 text-left text-[14px] font-semibold" aria-label={`Speed ${speed} times, change`}>{speed}×</button>
              <div className="flex items-center gap-6">
                <button type="button" onClick={() => jump(Math.max(0, pos.sentence - 1))} aria-label="Previous sentence" className="grid size-11 place-items-center"><Icon name="chevL" size={26} /></button>
                <button type="button" onClick={() => { if (ended) setT(0); setPlaying((p) => !p); }} aria-label={playing ? "Pause" : ended ? "Start again" : "Play"}
                  className="grid size-[52px] place-items-center rounded-full bg-ink text-paper"><Icon name={playing ? "pause" : "play"} size={22} /></button>
                <button type="button" onClick={() => jump(pos.sentence + 1)} aria-label="Next sentence" className="grid size-11 place-items-center"><Icon name="chevR" size={26} /></button>
              </div>
              <span className="w-16" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
