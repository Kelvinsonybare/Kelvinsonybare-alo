import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useSyncExternalStore } from "react";
import type { Lang } from "@alo/catalogue";
import { defaultSettings, type Progress, type ProgressMap, type Settings } from "@alo/sync";

export type { Progress, Settings };

/**
 * Reader preferences and progress, kept on the device. With an account, the
 * same data syncs to Supabase (see lib/account.tsx). Same shape as the web app.
 */
export interface Prefs { loaded: boolean; languages: Lang[] | null; progress: ProgressMap; settings: Settings }

const KEY = "alo:v1";
let state: Prefs = { loaded: false, languages: null, progress: {}, settings: defaultSettings };
const listeners = new Set<() => void>();
type Change = { kind: "progress"; item: Progress } | { kind: "languages"; languages: Lang[] } | { kind: "settings"; settings: Settings };
const changeListeners = new Set<(c: Change) => void>();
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

export const prefsStore = {
  get: () => state,
  /** Replace with synced data, without reporting it as a reader change. */
  replace: (next: Partial<Omit<Prefs, "loaded">>) => write({ ...state, ...next }),
  onChange: (fn: (c: Change) => void) => { changeListeners.add(fn); return () => { changeListeners.delete(fn); }; },
};

export function usePrefs() {
  const prefs = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state);
  const setLanguages = useCallback((languages: Lang[]) => {
    write({ ...state, languages });
    changeListeners.forEach((fn) => fn({ kind: "languages", languages }));
  }, []);
  const saveProgress = useCallback((p: Omit<Progress, "updatedAt">) => {
    // Once finished, a book stays finished even if you reopen an earlier part.
    const item: Progress = { ...p, status: p.status ?? state.progress[p.bookId]?.status ?? "reading", updatedAt: Date.now() };
    write({ ...state, progress: { ...state.progress, [p.bookId]: item } });
    changeListeners.forEach((fn) => fn({ kind: "progress", item }));
  }, []);
  const setSettings = useCallback((patch: Partial<Settings>) => {
    const settings = { ...state.settings, ...patch };
    write({ ...state, settings });
    changeListeners.forEach((fn) => fn({ kind: "settings", settings }));
  }, []);
  return { prefs, setLanguages, saveProgress, setSettings };
}
