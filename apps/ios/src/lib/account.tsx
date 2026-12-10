import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import { pushLanguages, pushProgress, pushSettings, syncAll, type Progress } from "@alo/sync";
import { prefsStore } from "./prefs";
import { accountsEnabled, supabase } from "./supabase";

type SyncState = "idle" | "syncing" | "synced" | "offline";
interface Account { enabled: boolean; session: Session | null; sync: SyncState; lastSynced: number | null; syncNow: () => Promise<void> }

const Ctx = createContext<Account>({ enabled: false, session: null, sync: "idle", lastSynced: null, syncNow: async () => {} });
export const useAccount = () => useContext(Ctx);

/**
 * Keeps the device and the account in step: a full sync on sign-in and each
 * time the app comes to the foreground, and an upload shortly after each change.
 */
export function AccountProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sync, setSync] = useState<SyncState>("idle");
  const [lastSynced, setLastSynced] = useState<number | null>(null);
  const pending = useRef(new Map<string, Progress>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncNow = useCallback(async () => {
    const uid = (await supabase?.auth.getSession())?.data.session?.user.id;
    if (!supabase || !uid) return;
    setSync("syncing");
    try {
      const local = prefsStore.get();
      const res = await syncAll(supabase, uid, { progress: local.progress, languages: local.languages });
      prefsStore.replace({ progress: res.progress, languages: res.languages ?? local.languages, ...(res.settings ? { settings: res.settings } : {}) });
      setSync("synced");
      setLastSynced(Date.now());
    } catch {
      setSync("offline");
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); if (data.session) void syncNow(); });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "SIGNED_IN") void syncNow();
      if (event === "SIGNED_OUT") { setSync("idle"); setLastSynced(null); }
    });
    const app = AppState.addEventListener("change", (st) => { if (st === "active") void syncNow(); });
    return () => { sub.subscription.unsubscribe(); app.remove(); };
  }, [syncNow]);

  useEffect(() => prefsStore.onChange(async (c) => {
    const uid = (await supabase?.auth.getSession())?.data.session?.user.id;
    if (!supabase || !uid) return;
    const db = supabase;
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

  return <Ctx.Provider value={{ enabled: accountsEnabled, session, sync, lastSynced, syncNow }}>{children}</Ctx.Provider>;
}
