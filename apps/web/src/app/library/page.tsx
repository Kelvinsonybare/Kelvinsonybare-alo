"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getBook, type Book } from "@alo/catalogue";
import { Icon } from "@/components/Brand";
import { BookList } from "@/components/Rows";
import { Switch } from "@/components/Switch";
import { useAccount } from "@/lib/account";
import { formatBytes, offlineSupported, removeBook, storageUsed } from "@/lib/offline";
import { usePrefs } from "@/lib/prefs";

type Tab = "all" | "downloaded" | "finished";

export default function Library() {
  const { prefs, setSettings, setDownload } = usePrefs();
  const { enabled, session } = useAccount();
  const [tab, setTab] = useState<Tab>("all");
  const [used, setUsed] = useState<number | null>(null);
  useEffect(() => { storageUsed().then(setUsed); }, [prefs?.downloads]);
  if (!prefs) return null;

  const progress = Object.values(prefs.progress).sort((a, b) => b.updatedAt - a.updatedAt);
  const books = (ids: string[]) => ids.map((id) => getBook(id)).filter((b): b is Book => !!b);
  const lists: Record<Tab, Book[]> = {
    all: books(progress.map((p) => p.bookId)),
    downloaded: books(Object.keys(prefs.downloads)),
    finished: books(progress.filter((p) => p.status === "finished").map((p) => p.bookId)),
  };
  const empty: Record<Tab, string> = {
    all: "Books you start appear here.",
    downloaded: "Nothing downloaded yet. Open a book and choose “Download for offline reading”.",
    finished: "Books you finish appear here.",
  };
  const downloadedBytes = Object.values(prefs.downloads).reduce((n, d) => n + d.bytes, 0);

  return (
    <div className="mx-auto max-w-[760px] px-5 pt-8 md:px-10 md:pt-12">
      <h1 className="font-serif text-[32px] font-semibold tracking-[-0.02em]">Library</h1>
      {enabled && !session && (
        <Link href="/account" className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-card px-4 py-3 text-[15px]">
          <span>Sign in to keep your place on every device</span><span className="shrink-0 font-medium text-clay">Sign in</span>
        </Link>
      )}

      <div role="tablist" aria-label="Library" className="mt-5 flex rounded-[9px] bg-fill p-0.5 text-[13px] font-semibold">
        {(["all", "downloaded", "finished"] as Tab[]).map((t) => (
          <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`flex-1 rounded-[7px] py-1.5 capitalize ${tab === t ? "bg-card text-ink shadow-[0_1px_3px_rgba(0,0,0,.12)]" : "text-ink-2"}`}>
            {t === "all" ? "All" : t === "downloaded" ? "Downloaded" : "Finished"}
          </button>
        ))}
      </div>

      <div className="mt-4" role="tabpanel">
        {lists[tab].length ? <BookList items={lists[tab]} /> : <p className="rounded-xl bg-card px-4 py-5 text-ink-2">{empty[tab]}</p>}
      </div>

      <h2 className="mb-2 mt-9 text-[13px] font-semibold tracking-[0.02em] text-ink-3">STORAGE AND DATA</h2>
      <div className="overflow-hidden rounded-xl bg-card">
        <div className="px-4 py-3">
          <div className="flex justify-between"><span className="font-medium">Downloaded books</span><span className="text-[14px] text-ink-3">{formatBytes(downloadedBytes)}</span></div>
          {used !== null && <p className="mt-0.5 text-[13px] text-ink-3">Àlọ́ uses {formatBytes(used)} on this device in total.</p>}
          {!offlineSupported() && <p className="mt-1 text-[13px] text-ink-3">This browser can't keep books offline.</p>}
          {Object.keys(prefs.downloads).length > 0 && (
            <button type="button" className="mt-2 text-[14px] font-medium text-clay"
              onClick={async () => { for (const id of Object.keys(prefs.downloads)) { await removeBook(id); setDownload(id, null); } }}>
              Remove all downloads
            </button>
          )}
        </div>
        <div className="border-t border-hair">
          <Switch label="Download on Wi-Fi only" hint="Never use your data bundle for downloads" checked={prefs.settings.wifiOnly} onChange={(v) => setSettings({ wifiOnly: v })} />
        </div>
        <div className="border-t border-hair">
          <Switch label="Data saver audio" hint="About half the size, voices stay clear. Applies when narration arrives." checked={prefs.settings.dataSaver} onChange={(v) => setSettings({ dataSaver: v })} />
        </div>
      </div>
      <p className="mt-3 flex items-center gap-2 text-[13px] text-ink-3"><Icon name="wifiOff" size={15} />Downloaded books open without a connection.</p>
    </div>
  );
}
