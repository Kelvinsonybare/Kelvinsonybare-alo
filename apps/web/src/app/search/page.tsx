"use client";

import { useState } from "react";
import { catalogue } from "@alo/catalogue";
import { Icon } from "@/components/Brand";
import { BookList } from "@/components/Rows";

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default function Search() {
  const [q, setQ] = useState("");
  const results = q.trim() ? catalogue.filter((b) => fold(`${b.title} ${b.author} ${b.genre}`).includes(fold(q.trim()))) : catalogue;
  return (
    <div className="mx-auto max-w-[760px] px-5 pt-8 md:px-10 md:pt-12">
      <h1 className="font-serif text-[32px] font-semibold tracking-[-0.02em]">Search</h1>
      <label className="mt-4 flex h-11 items-center gap-2 rounded-xl bg-fill px-3 text-ink-3 focus-within:outline-2 focus-within:outline-clay">
        <Icon name="search" size={18} />
        <span className="sr-only">Search books, authors and genres</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Books, authors, genres" className="flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-3" />
      </label>
      <p className="mt-2 text-[13px] text-ink-3">Tone marks are optional: “ijapa” finds Ìjàpá.</p>
      <div className="mt-5">{results.length ? <BookList items={results} /> : <p className="text-ink-2">No books match “{q}”.</p>}</div>
    </div>
  );
}
