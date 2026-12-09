"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Lang } from "@alo/catalogue";
import type { Progress, ProgressMap } from "@alo/sync";

export type { Progress };

/**
 * Reader preferences and progress, kept on this device. With an account, the
 * same data syncs to Supabase (see lib/account.tsx).
 */
export interface Prefs { languages: Lang[] | null; progress: ProgressMap }

const KEY = "alo:v1";
const empty: Prefs = { languages: null, progress: {} };
let cache: Prefs | null = null;
const listeners = new Set<() => void>();
/** Changes made by the reader (not by a sync), so the account layer can upload them. */
type Change = { kind: "progress"; item: Progress } | { kind: "languages"; languages: Lang[] };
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
  const saveProgress = useCallback((p: Omit<Progress, "updatedAt">) => {
    const item = { ...p, updatedAt: Date.now() };
    write({ ...read(), progress: { ...read().progress, [p.bookId]: item } });
    changeListeners.forEach((fn) => fn({ kind: "progress", item }));
  }, []);
  return { prefs, setLanguages, saveProgress };
}
