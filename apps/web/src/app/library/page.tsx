"use client";

import { getBook } from "@alo/catalogue";
import { BookList } from "@/components/Rows";
import { usePrefs } from "@/lib/prefs";

export default function Library() {
  const { prefs } = usePrefs();
  const items = prefs ? Object.values(prefs.progress).sort((a, b) => b.updatedAt - a.updatedAt).map((p) => getBook(p.bookId)!).filter(Boolean) : [];
  return (
    <div className="mx-auto max-w-[760px] px-5 pt-8 md:px-10 md:pt-12">
      <h1 className="font-serif text-[32px] font-semibold tracking-[-0.02em]">Library</h1>
      <div className="mt-6">
        {prefs && (items.length ? <BookList items={items} /> : (
          <p className="rounded-xl bg-card px-4 py-5 text-ink-2">Books you start appear here. Downloads for offline reading arrive in a later build.</p>
        ))}
      </div>
    </div>
  );
}
