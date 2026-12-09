import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useSyncExternalStore } from "react";
import type { Lang } from "@alo/catalogue";

/**
 * Reader preferences and progress, kept on the device until accounts arrive
 * (Supabase). Same shape as the web app and public.library_items.
 */
export interface Progress { bookId: string; chapterId: string; paragraph: number; mode: "read" | "listen" | "readalong"; updatedAt: number }
export interface Prefs { loaded: boolean; languages: Lang[] | null; progress: Record<string, Progress> }

const KEY = "alo:v1";
let state: Prefs = { loaded: false, languages: null, progress: {} };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

AsyncStorage.getItem(KEY)
  .then((raw) => { state = { ...state, ...(raw ? JSON.parse(raw) : {}), loaded: true }; emit(); })
  .catch(() => { state = { ...state, loaded: true }; emit(); });

function write(next: Prefs) {
  state = next;
  emit();
  const { loaded: _l, ...persist } = next;
  AsyncStorage.setItem(KEY, JSON.stringify(persist)).catch(() => {});
}

export function usePrefs() {
  const prefs = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => state);
  const setLanguages = useCallback((languages: Lang[]) => write({ ...state, languages }), []);
  const saveProgress = useCallback((p: Omit<Progress, "updatedAt">) =>
    write({ ...state, progress: { ...state.progress, [p.bookId]: { ...p, updatedAt: Date.now() } } }), []);
  return { prefs, setLanguages, saveProgress };
}
