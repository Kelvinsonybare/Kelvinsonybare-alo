"use client";

import { getBook } from "@alo/catalogue";
import { BookList } from "@/components/Rows";
import Link from "next/link";
import { usePrefs } from "@/lib/prefs";
import { useAccount } from "@/lib/account";

export default function Library() {
  const { prefs } = usePrefs();
  const { enabled, session } = useAccount();
  const items = prefs ? Object.values(prefs.progress).sort((a, b) => b.updatedAt - a.updatedAt).map((p) => getBook(p.bookId)!).filter(Boolean) : [];
  return (
    <div className="mx-auto max-w-[760px] px-5 pt-8 md:px-10 md:pt-12">
      <h1 className="font-serif text-[32px] font-semibold tracking-[-0.02em]">Library</h1>
      {enabled && !session && (
        <Link href="/account" className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-card px-4 py-3 text-[15px]">
          <span>Sign in to keep your place on every device</span><span className="shrink-0 font-medium text-clay">Sign in</span>
        </Link>
      )}
      <div className="mt-6">
        {prefs && (items.length ? <BookList items={items} /> : (
          <p className="rounded-xl bg-card px-4 py-5 text-ink-2">Books you start appear here. Downloads for offline reading arrive in a later build.</p>
        ))}
      </div>
    </div>
  );
}
