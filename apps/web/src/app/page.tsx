"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { books, folktales, getBook } from "@alo/catalogue";
import { Cover, Icon } from "@/components/Brand";
import { BookList, altFor } from "@/components/Rows";
import { Marked } from "@/components/Marked";
import { usePrefs } from "@/lib/prefs";
import { useAccount } from "@/lib/account";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default function Home() {
  const router = useRouter();
  const { prefs } = usePrefs();
  const { enabled, session } = useAccount();
  const who = (session?.user.user_metadata?.display_name as string | undefined) ?? session?.user.email;
  useEffect(() => { if (prefs && !prefs.languages) router.replace("/welcome"); }, [prefs, router]);

  const last = prefs ? Object.values(prefs.progress).sort((a, b) => b.updatedAt - a.updatedAt)[0] : undefined;
  const lastBook = last && getBook(last.bookId);
  const lastChapter = lastBook?.chapters.find((c) => c.id === last?.chapterId);
  const langs = prefs?.languages ?? ["en"];
  const shelf = [...books].sort((a, b) => Number(b.languages.some((l) => l !== "en" && langs.includes(l))) - Number(a.languages.some((l) => l !== "en" && langs.includes(l))));

  return (
    <div className="mx-auto max-w-[920px] px-5 pt-8 md:px-10 md:pt-12">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[13px] font-medium text-ink-3">{prefs ? `${greeting()}${session?.user.user_metadata?.display_name ? `, ${who}` : ""}` : "\u00a0"}</p>
          <h1 className="font-serif text-[32px] font-semibold tracking-[-0.02em]">Home</h1>
        </div>
        {enabled && (
          <Link href="/account" aria-label={session ? "Your account" : "Sign in"} className="mb-1 grid size-10 place-items-center rounded-full bg-sand text-[15px] font-semibold text-ink md:hidden">
            {session ? (who ?? "?").slice(0, 1).toUpperCase() : <Icon name="user" size={18} />}
          </Link>
        )}
      </div>

      {lastBook && lastChapter ? (
        <Link href={`/read/${lastBook.id}/${lastChapter.id}`} className="mt-5 flex items-center gap-4 rounded-2xl bg-card p-3.5 hover:bg-fill/40">
          <Cover coverKey={lastBook.coverKey} width={60} alt={altFor(lastBook)} />
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] text-ink-3">Continue reading</span>
            <span className="block truncate font-semibold"><Marked text={lastBook.title} /></span>
            <span className="block text-[13px] text-ink-3">Chapter {lastChapter.n} of {lastBook.chapters.length} · {lastChapter.title}</span>
            <span className="mt-2.5 block h-[3px] overflow-hidden rounded bg-hair" aria-hidden>
              <span className="block h-full bg-clay" style={{ width: `${(lastChapter.n / lastBook.chapters.length) * 100}%` }} />
            </span>
          </span>
          <span className="grid size-10 place-items-center rounded-full bg-ink text-paper" aria-hidden><Icon name="book" size={18} /></span>
        </Link>
      ) : (
        <Link href={`/book/${folktales[0].id}`} className="mt-5 flex items-center gap-4 rounded-2xl bg-card p-3.5 hover:bg-fill/40">
          <Cover coverKey={folktales[0].coverKey} width={60} alt={altFor(folktales[0])} />
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] text-ink-3">Start here, it's free</span>
            <span className="block font-semibold"><Marked text={folktales[0].title} /></span>
            <span className="block text-[13px] text-ink-3">A Yoruba folktale about clever words and greed</span>
          </span>
          <Icon name="chevR" size={16} className="text-ink-3" />
        </Link>
      )}

      <section aria-labelledby="folktales" className="mt-9">
        <div className="mb-2.5 flex items-baseline justify-between">
          <h2 id="folktales" className="text-[19px] font-bold tracking-[-0.02em]"><Marked text="Àlọ́ Folktales" /></h2>
          <Link href="/tonight" className="text-[15px] font-medium text-clay">See all</Link>
        </div>
        <BookList items={folktales} />
      </section>

      <section aria-labelledby="new" className="mt-9">
        <h2 id="new" className="mb-3 text-[19px] font-bold tracking-[-0.02em]">New from Nigerian authors</h2>
        <ul className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-6 md:px-0">
          {shelf.map((b) => (
            <li key={b.id} className="w-[112px] flex-none snap-start md:w-auto">
              <Link href={`/book/${b.id}`} className="block">
                <Cover coverKey={b.coverKey} width={112} alt={altFor(b)} className="md:!h-auto md:!w-full md:aspect-[2/3]" />
                <span className="mt-2 block text-[13px] font-semibold leading-tight">{b.title}</span>
                <span className="block text-[12px] text-ink-3"><Marked text={b.author} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
