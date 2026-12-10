import type { SupabaseClient } from "@supabase/supabase-js";
import type { Lang } from "@alo/catalogue";

/**
 * Sync between the device and Supabase, shared by the web and iPhone apps.
 * The device is always usable on its own; an account adds a copy in the cloud
 * so your place follows you. One position per book: the most recent wins.
 */

export interface Progress {
  bookId: string;
  chapterId: string;
  paragraph: number;
  mode: "read" | "listen" | "readalong";
  /** Milliseconds since epoch, when this position was last changed. */
  updatedAt: number;
  /** Set once the reader reaches the end of the last chapter. */
  status?: "reading" | "finished";
}

/** Download and audio preferences, stored on the profile. */
export interface Settings { dataSaver: boolean; wifiOnly: boolean }
export const defaultSettings: Settings = { dataSaver: true, wifiOnly: true };

export type ProgressMap = Record<string, Progress>;

/** Row shape of public.library_items. */
export interface LibraryRow {
  user_id: string;
  book_id: string;
  status: "saved" | "reading" | "finished";
  mode: Progress["mode"];
  chapter_id: string | null;
  paragraph: number;
  sentence: number;
  audio_ms: number;
  updated_at: string;
}

export const toRow = (userId: string, p: Progress): LibraryRow => ({
  user_id: userId,
  book_id: p.bookId,
  status: p.status ?? "reading",
  mode: p.mode,
  chapter_id: p.chapterId,
  paragraph: p.paragraph,
  sentence: 0,
  audio_ms: 0,
  updated_at: new Date(p.updatedAt).toISOString(),
});

export const fromRow = (r: LibraryRow): Progress | null =>
  r.chapter_id
    ? { bookId: r.book_id, chapterId: r.chapter_id, paragraph: r.paragraph, mode: r.mode, updatedAt: Date.parse(r.updated_at), status: r.status === "finished" ? "finished" : "reading" }
    : null;

/**
 * Merge two sets of positions. For each book the later `updatedAt` wins, so
 * reading on the phone then opening the web picks up where the phone left off.
 * Returns the merged map and the books whose local copy is newer (to upload).
 */
export function merge(local: ProgressMap, remote: ProgressMap): { merged: ProgressMap; toUpload: Progress[] } {
  const merged: ProgressMap = { ...remote };
  const toUpload: Progress[] = [];
  for (const [id, l] of Object.entries(local)) {
    const r = remote[id];
    if (!r || l.updatedAt > r.updatedAt) {
      merged[id] = l;
      toUpload.push(l);
    }
  }
  return { merged, toUpload };
}

/** Download every position for the signed-in reader. */
export async function pullProgress(db: SupabaseClient): Promise<ProgressMap> {
  const { data, error } = await db.from("library_items").select("*");
  if (error) throw error;
  const out: ProgressMap = {};
  for (const row of (data ?? []) as LibraryRow[]) {
    const p = fromRow(row);
    if (p) out[p.bookId] = p;
  }
  return out;
}

/** Upload positions. Upsert keeps one row per reader per book. */
export async function pushProgress(db: SupabaseClient, userId: string, items: Progress[]): Promise<void> {
  if (!items.length) return;
  const { error } = await db.from("library_items").upsert(items.map((p) => toRow(userId, p)), { onConflict: "user_id,book_id" });
  if (error) throw error;
}

/** Languages live on the reader's profile row. */
export async function pullLanguages(db: SupabaseClient, userId: string): Promise<Lang[] | null> {
  const { data, error } = await db.from("profiles").select("languages").eq("id", userId).maybeSingle();
  if (error) throw error;
  return (data?.languages as Lang[] | undefined) ?? null;
}

export async function pushLanguages(db: SupabaseClient, userId: string, languages: Lang[]): Promise<void> {
  const { error } = await db.from("profiles").update({ languages }).eq("id", userId);
  if (error) throw error;
}

export async function pullSettings(db: SupabaseClient, userId: string): Promise<Settings | null> {
  const { data, error } = await db.from("profiles").select("data_saver, wifi_only").eq("id", userId).maybeSingle();
  if (error) throw error;
  return data ? { dataSaver: data.data_saver, wifiOnly: data.wifi_only } : null;
}

export async function pushSettings(db: SupabaseClient, userId: string, s: Settings): Promise<void> {
  const { error } = await db.from("profiles").update({ data_saver: s.dataSaver, wifi_only: s.wifiOnly }).eq("id", userId);
  if (error) throw error;
}

/**
 * Full sync after sign-in or when the app comes back to the foreground:
 * pull, merge, upload what's newer here, and return the merged state.
 */
export async function syncAll(db: SupabaseClient, userId: string, local: { progress: ProgressMap; languages: Lang[] | null }) {
  const remote = await pullProgress(db);
  const { merged, toUpload } = merge(local.progress, remote);
  await pushProgress(db, userId, toUpload);
  let languages = local.languages;
  const remoteLangs = await pullLanguages(db, userId);
  // A fresh account has the default ['en']; the device's own choice wins then.
  if (local.languages && (!remoteLangs || (remoteLangs.length === 1 && remoteLangs[0] === "en"))) await pushLanguages(db, userId, local.languages);
  else if (remoteLangs) languages = remoteLangs;
  const settings = (await pullSettings(db, userId)) ?? defaultSettings;
  return { progress: merged, languages, settings, uploaded: toUpload.length };
}

/** Friendly words for the auth errors people actually hit. */
export function authMessage(error: { message?: string; code?: string } | null | undefined): string {
  const m = (error?.code || error?.message || "").toLowerCase();
  if (m.includes("invalid_credentials") || m.includes("invalid login")) return "That email and password don't match. Check them and try again.";
  if (m.includes("user_already_exists") || m.includes("already registered")) return "There's already an account with that email. Sign in instead.";
  if (m.includes("weak_password") || m.includes("password should")) return "Use a password of at least 8 characters.";
  if (m.includes("email_not_confirmed")) return "Confirm your email first: we sent you a link.";
  if (m.includes("over_email_send_rate_limit") || m.includes("rate limit")) return "Too many attempts. Wait a minute and try again.";
  if (m.includes("fetch") || m.includes("network")) return "You're offline. Your reading is saved on this device and will sync later.";
  return "Something went wrong. Try again in a moment.";
}
