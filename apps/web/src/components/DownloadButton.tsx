"use client";

import { useState } from "react";
import { Icon } from "./Brand";
import { downloadBook, formatBytes, offlineSupported, onMobileData, removeBook } from "@/lib/offline";
import { usePrefs } from "@/lib/prefs";

/** Download a book for offline reading, or remove it. Shows the size before and after. */
export function DownloadButton({ bookId }: { bookId: string }) {
  const { prefs, setDownload } = usePrefs();
  const [state, setState] = useState<{ busy: boolean; done?: number; total?: number; error?: string }>({ busy: false });
  if (!prefs || !offlineSupported()) return null;
  const saved = prefs.downloads[bookId];

  async function download() {
    if (prefs!.settings.wifiOnly && onMobileData()) {
      setState({ busy: false, error: "You're on mobile data, and downloads are set to Wi-Fi only. Change this in Library." });
      return;
    }
    setState({ busy: true });
    try {
      const bytes = await downloadBook(bookId, (done, total) => setState({ busy: true, done, total }));
      setDownload(bookId, { bytes, at: Date.now() });
      setState({ busy: false });
    } catch {
      setState({ busy: false, error: "The download stopped. Check your connection and try again." });
    }
  }
  async function remove() {
    await removeBook(bookId);
    setDownload(bookId, null);
  }

  return (
    <div className="mt-3">
      {saved ? (
        <div className="flex items-center gap-3 rounded-xl bg-card px-4 py-3">
          <Icon name="check" size={20} className="text-palm" />
          <p className="flex-1 text-[15px]"><span className="font-medium">Downloaded</span> <span className="text-ink-3">· {formatBytes(saved.bytes)} · reads offline</span></p>
          <button type="button" onClick={remove} className="text-[15px] font-medium text-clay">Remove</button>
        </div>
      ) : (
        <button type="button" onClick={download} disabled={state.busy} aria-live="polite"
          className="flex w-full items-center gap-3 rounded-xl bg-card px-4 py-3 text-left disabled:opacity-80">
          <Icon name="download" size={20} className="text-clay" />
          <span className="flex-1 text-[15px] font-medium">
            {state.busy ? `Downloading… ${state.total ? `${state.done} of ${state.total}` : ""}` : "Download for offline reading"}
          </span>
          <span className="text-[13px] text-ink-3">{prefs.settings.wifiOnly ? "Wi-Fi only" : "Any network"}</span>
        </button>
      )}
      {state.error && <p role="alert" className="mt-2 border-l-[3px] border-clay bg-card px-3 py-2 text-[14px]">{state.error}</p>}
    </div>
  );
}
