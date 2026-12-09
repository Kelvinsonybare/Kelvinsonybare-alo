"use client";

import Link from "next/link";
import { useState } from "react";
import { authMessage } from "@alo/sync";
import { Icon } from "@/components/Brand";
import { useAccount } from "@/lib/account";
import { supabase } from "@/lib/supabase";

const ago = (t: number) => {
  const s = Math.round((Date.now() - t) / 1000);
  return s < 60 ? "just now" : s < 3600 ? `${Math.round(s / 60)} min ago` : `${Math.round(s / 3600)} h ago`;
};

export default function AccountPage() {
  const { enabled, ready, session, sync, lastSynced, syncNow } = useAccount();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "error" | "info"; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const db = supabase();
    if (!db) return;
    setBusy(true);
    setMsg(null);
    const res = mode === "in"
      ? await db.auth.signInWithPassword({ email, password })
      : await db.auth.signUp({ email, password, options: { data: { display_name: name.trim() || undefined }, emailRedirectTo: `${location.origin}/account` } });
    setBusy(false);
    if (res.error) return setMsg({ kind: "error", text: authMessage(res.error) });
    if (mode === "up" && !res.data.session) setMsg({ kind: "info", text: `We sent a link to ${email}. Open it to finish creating your account.` });
  }

  const title = "font-serif text-[32px] font-semibold tracking-[-0.02em]";
  const field = "h-11 w-full rounded-lg border border-hair bg-card px-3 text-[16px] text-ink placeholder:text-ink-3 focus:border-clay focus:outline-none";

  if (!enabled) {
    return (
      <div className="mx-auto max-w-md px-5 pt-8 md:pt-12">
        <h1 className={title}>Account</h1>
        <p className="mt-4 rounded-xl bg-card p-4 text-ink-2">Accounts aren't switched on in this test build yet. Your reading is saved on this device.</p>
      </div>
    );
  }
  if (!ready) return <div className="mx-auto max-w-md px-5 pt-12 text-ink-3">Loading…</div>;

  if (session) {
    const u = session.user;
    const display = (u.user_metadata?.display_name as string | undefined) ?? u.email;
    return (
      <div className="mx-auto max-w-md px-5 pt-8 md:pt-12">
        <h1 className={title}>Account</h1>
        <div className="mt-6 overflow-hidden rounded-xl bg-card">
          <div className="flex items-center gap-3 px-4 py-3.5">
            <span aria-hidden className="grid size-10 place-items-center rounded-full bg-sand font-semibold text-ink">{(display ?? "?").slice(0, 1).toUpperCase()}</span>
            <div className="min-w-0"><p className="truncate font-semibold">{display}</p><p className="truncate text-[13px] text-ink-3">{u.email}</p></div>
          </div>
          <div className="flex items-center gap-3 border-t border-hair px-4 py-3.5">
            <Icon name={sync === "offline" ? "wifiOff" : "check"} size={20} className={sync === "offline" ? "text-ink-3" : "text-palm"} />
            <p className="flex-1 text-[15px]" role="status">
              {sync === "syncing" ? "Syncing…" : sync === "offline" ? "Offline. Changes will sync when you're back." : lastSynced ? `Synced ${ago(lastSynced)}` : "Your place syncs across your phone and the web."}
            </p>
            <button type="button" onClick={() => void syncNow()} className="text-[15px] font-medium text-clay">Sync now</button>
          </div>
        </div>
        <button type="button" onClick={() => void supabase()?.auth.signOut()} className="mt-6 h-11 w-full rounded-xl bg-fill font-semibold text-clay">Sign out</button>
        <p className="mt-3 text-[13px] text-ink-3">Signing out keeps your reading on this device.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-5 pt-8 md:pt-12">
      <h1 className={title}>{mode === "in" ? "Sign in" : "Create an account"}</h1>
      <p className="mt-2 text-ink-2">Keep your place in every book across your phone and the web.</p>
      <div role="tablist" aria-label="Sign in or create an account" className="mt-6 flex rounded-[9px] bg-fill p-0.5 text-[14px] font-semibold">
        {(["in", "up"] as const).map((m) => (
          <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => { setMode(m); setMsg(null); }}
            className={`flex-1 rounded-[7px] py-1.5 ${mode === m ? "bg-card text-ink shadow-[0_1px_3px_rgba(0,0,0,.12)]" : "text-ink-2"}`}>
            {m === "in" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="mt-5 space-y-3">
        {mode === "up" && (
          <label className="block"><span className="mb-1 block text-[13px] font-medium text-ink-2">Your name</span>
            <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="Adaeze" /></label>
        )}
        <label className="block"><span className="mb-1 block text-[13px] font-medium text-ink-2">Email</span>
          <input className={field} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" /></label>
        <label className="block"><span className="mb-1 block text-[13px] font-medium text-ink-2">Password</span>
          <input className={field} type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "in" ? "current-password" : "new-password"} />
          {mode === "up" && <span className="mt-1 block text-[12px] text-ink-3">At least 8 characters.</span>}</label>
        {msg && <p role={msg.kind === "error" ? "alert" : "status"} className={`rounded-lg px-3 py-2.5 text-[14px] ${msg.kind === "error" ? "border-l-[3px] border-clay bg-card text-ink" : "border-l-[3px] border-palm bg-card text-ink"}`}>{msg.text}</p>}
        <button type="submit" disabled={busy} className="h-[50px] w-full rounded-xl bg-ink text-[16px] font-semibold text-paper disabled:opacity-50">
          {busy ? "One moment…" : mode === "in" ? "Sign in" : "Create account"}
        </button>
      </form>
      <p className="mt-4 text-[13px] text-ink-3">You don't need an account to read. <Link href="/" className="font-medium text-clay">Keep reading without one</Link>.</p>
    </div>
  );
}
