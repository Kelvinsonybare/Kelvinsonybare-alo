"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Inlined at build time by Next.js. Trimmed so a stray space or newline pasted
// into the Vercel settings can't break accounts.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

/** True when this build has a Supabase project to talk to. */
export const accountsEnabled = Boolean(url && key);

let client: SupabaseClient | null = null;

/** The browser Supabase client (publishable key only), or null when accounts aren't set up. */
export function supabase(): SupabaseClient | null {
  if (!url || !key) return null;
  client ??= createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "alo-auth" } });
  return client;
}
