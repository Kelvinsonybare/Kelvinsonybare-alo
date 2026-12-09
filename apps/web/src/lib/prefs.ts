"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Lang } from "@alo/catalogue";

/**
 * Reader preferences and progress, kept on this device until accounts arrive
 * (Supabase). Shape matches public.library_items so it can sync later.
 */
export interface Progress { bookId: string; chapterId: string; paragraph: number; mode: "read" | "listen" | "readalong"; updatedAt: number }
export interface Prefs { languages: Lang[] | null; progress: Record<string, Progress> }

const KEY = "alo:v1";
const empty: Prefs = { languages: null, progress: {} };
let cache: Prefs | null = null;
const listeners = new Set<() => void>();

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

/** Returns null during server render, so pages render a neutral state first. */
export function usePrefs() {
  const prefs = useSyncExternalStore(subscribe, read, () => null);
  const setLanguages = useCallback((languages: Lang[]) => write({ ...read(), languages }), []);
  const saveProgress = useCallback((p: Omit<Progress, "updatedAt">) =>
    write({ ...read(), progress: { ...read().progress, [p.bookId]: { ...p, updatedAt: Date.now() } } }), []);
  return { prefs, setLanguages, saveProgress };
}
