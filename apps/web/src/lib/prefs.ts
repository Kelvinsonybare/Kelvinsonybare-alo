"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Lang } from "@alo/catalogue";
import { defaultSettings, type Progress, type ProgressMap, type Settings } from "@alo/sync";

export type { Progress, Settings };

/**
 * Reader preferences and progress, kept on this device. With an account, the
 * same data syncs to Supabase (see lib/account.tsx).
 */
export interface Download { bytes: number; at: number }
export interface Prefs {
  languages: Lang[] | null;
  progress: ProgressMap;
  settings: Settings;
  /** Books saved for offline reading on this device (not synced: downloads belong to a device). */
  downloads: Record<string, Download>;
}

const KEY = "alo:v1";
const empty: Prefs = { languages: null, progress: {}, settings: defaultSettings, downloads: {} };
let cache: Prefs | null = null;
const listeners = new Set<() => void>();
/** Changes made by the reader (not by a sync), so the account layer can upload them. */
type Change = { kind: "progress"; item: Progress } | { kind: "languages"; languages: Lang[] } | { kind: "settings"; settings: Settings };
const changeListeners = new Set<(c: Change) => void>();

function read(): Prefs {
  if (cache) return cache;
  try { cache = { ...empty, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { cache = empty; }
  return cache!;
}
function write(next: Prefs) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep in memory */ }
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };

export const prefsStore = {
  get: read,
  /** Replace with synced data, without reporting it as a reader change. */
  replace: (next: Partial<Prefs>) => write({ ...read(), ...next }),
  onChange: (fn: (c: Change) => void) => { changeListeners.add(fn); return () => { changeListeners.delete(fn); }; },
};

/** Returns null during server render, so pages render a neutral state first. */
export function usePrefs() {
  const prefs = useSyncExternalStore(subscribe, read, () => null);
  const setLanguages = useCallback((languages: Lang[]) => {
    write({ ...read(), languages });
    changeListeners.forEach((fn) => fn({ kind: "languages", languages }));
  }, []);
  const setSettings = useCallback((patch: Partial<Settings>) => {
    const settings = { ...read().settings, ...patch };
    write({ ...read(), settings });
    changeListeners.forEach((fn) => fn({ kind: "settings", settings }));
  }, []);
  const setDownload = useCallback((bookId: string, d: Download | null) => {
    const downloads = { ...read().downloads };
    if (d) downloads[bookId] = d; else delete downloads[bookId];
    write({ ...read(), downloads });
  }, []);
  const saveProgress = useCallback((p: Omit<Progress, "updatedAt">) => {
    const prev = read().progress[p.bookId];
    // Once finished, a book stays finished even if you reopen an earlier part.
    const item: Progress = { ...p, status: p.status ?? prev?.status ?? "reading", updatedAt: Date.now() };
    write({ ...read(), progress: { ...read().progress, [p.bookId]: item } });
    changeListeners.forEach((fn) => fn({ kind: "progress", item }));
  }, []);
  return { prefs, setLanguages, saveProgress, setSettings, setDownload };
}
