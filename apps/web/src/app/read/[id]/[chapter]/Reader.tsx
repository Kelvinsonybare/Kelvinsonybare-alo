"use client";

import Link from "next/link";
import { useEffect } from "react";
import { getBook } from "@alo/catalogue";
import { Icon } from "@/components/Brand";
import { Marked } from "@/components/Marked";
import { usePrefs } from "@/lib/prefs";

/** The reading view. Audio and read-along arrive in milestone 3. */
export function Reader({ bookId, chapterId }: { bookId: string; chapterId: string }) {
  const book = getBook(bookId)!;
  const i = book.chapters.findIndex((c) => c.id === chapterId);
  const ch = book.chapters[i];
  const prev = book.chapters[i - 1];
  const next = book.chapters[i + 1]?.paragraphs ? book.chapters[i + 1] : undefined;
  const { saveProgress } = usePrefs();
  useEffect(() => { saveProgress({ bookId, chapterId, paragraph: 0, mode: "read" }); }, [bookId, chapterId, saveProgress]);

  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-hair bg-paper/95 px-4 backdrop-blur">
        <Link href={`/book/${bookId}`} aria-label="Close and go back to the book" className="grid size-11 place-items-center text-clay"><Icon name="chevD" size={24} /></Link>
        <p className="truncate text-[13px] font-medium text-ink-3"><Marked text={book.title} /></p>
        <span className="w-11" aria-hidden />
      </header>
      <main id="main"><article className="mx-auto max-w-[34em] px-5 pb-24 pt-10">
        <p className="text-[12px] font-semibold tracking-[0.08em] text-ink-3">{book.kind === "folktale" ? "PART" : "CHAPTER"} {ch.n}</p>
        <h1 className="mt-1 font-serif text-[28px] font-semibold tracking-[-0.01em]">{ch.title}</h1>
        <div className="mt-6 space-y-5 font-serif text-[20px] leading-[1.6] text-ink">
          {ch.paragraphs!.map((p, k) => <p key={k}><Marked text={p} serif /></p>)}
        </div>
        <nav aria-label="Chapters" className="mt-12 flex justify-between gap-4 border-t border-hair pt-5 text-[15px] font-medium">
          {prev?.paragraphs ? <Link href={`/read/${bookId}/${prev.id}`} className="text-clay">← {prev.title}</Link> : <span />}
          {next ? <Link href={`/read/${bookId}/${next.id}`} className="text-right text-clay">{next.title} →</Link>
            : <Link href={`/book/${bookId}`} className="text-right text-clay">{book.kind === "folktale" ? "The end · back to the book" : "End of sample"}</Link>}
        </nav>
      </article></main>
    </div>
  );
}
