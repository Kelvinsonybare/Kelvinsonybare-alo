"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { pushLanguages, pushProgress, pushSettings, syncAll, type Progress } from "@alo/sync";
import { prefsStore } from "./prefs";
import { accountsEnabled, supabase } from "./supabase";

type SyncState = "idle" | "syncing" | "synced" | "offline";
interface Account {
  enabled: boolean;
  ready: boolean;
  session: Session | null;
  sync: SyncState;
  lastSynced: number | null;
  syncNow: () => Promise<void>;
}

const Ctx = createContext<Account>({ enabled: false, ready: true, session: null, sync: "idle", lastSynced: null, syncNow: async () => {} });
export const useAccount = () => useContext(Ctx);

/**
 * Keeps the device and the account in step: a full sync on sign-in and when
 * the tab comes back into view, and an upload shortly after each change.
 * Without an account (or offline) the app keeps working from the device.
 */
export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(!accountsEnabled);
  const [sync, setSync] = useState<SyncState>("idle");
  const [lastSynced, setLastSynced] = useState<number | null>(null);
  const pending = useRef<Map<string, Progress>>(new Map());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncNow = useCallback(async () => {
    const db = supabase();
    const { data } = (await db?.auth.getSession()) ?? { data: { session: null } };
    const uid = data.session?.user.id;
    if (!db || !uid) return;
    setSync("syncing");
    try {
      const local = prefsStore.get();
      const res = await syncAll(db, uid, { progress: local.progress, languages: local.languages });
      prefsStore.replace({ progress: res.progress, languages: res.languages ?? local.languages, settings: res.settings });
      setSync("synced");
      setLastSynced(Date.now());
    } catch {
      setSync("offline");
    }
  }, []);

  useEffect(() => {
    const db = supabase();
    if (!db) return;
    db.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); if (data.session) void syncNow(); });
    const { data: sub } = db.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "SIGNED_IN") void syncNow();
      if (event === "SIGNED_OUT") { setSync("idle"); setLastSynced(null); }
    });
    const onFocus = () => { if (document.visibilityState === "visible") void syncNow(); };
    document.addEventListener("visibilitychange", onFocus);
    window.addEventListener("online", onFocus);
    return () => { sub.subscription.unsubscribe(); document.removeEventListener("visibilitychange", onFocus); window.removeEventListener("online", onFocus); };
  }, [syncNow]);

  // Upload reader changes, batched a moment after the last one.
  useEffect(() => prefsStore.onChange(async (c) => {
    const db = supabase();
    const uid = (await db?.auth.getSession())?.data.session?.user.id;
    if (!db || !uid) return;
    if (c.kind === "languages") { pushLanguages(db, uid, c.languages).catch(() => setSync("offline")); return; }
    if (c.kind === "settings") { pushSettings(db, uid, c.settings).catch(() => setSync("offline")); return; }
    pending.current.set(c.item.bookId, c.item);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const items = [...pending.current.values()];
      pending.current.clear();
      try { await pushProgress(db, uid, items); setSync("synced"); setLastSynced(Date.now()); }
      catch { setSync("offline"); items.forEach((i) => pending.current.set(i.bookId, i)); }
    }, 1500);
  }), []);

  return <Ctx.Provider value={{ enabled: accountsEnabled, ready, session, sync, lastSynced, syncNow }}>{children}</Ctx.Provider>;
}
