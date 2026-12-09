import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { AppState } from "react-native";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** True when this build has a Supabase project to talk to. */
export const accountsEnabled = Boolean(url && key);

/** The Supabase client (publishable key only), or null when accounts aren't set up. */
export const supabase: SupabaseClient | null = accountsEnabled
  ? createClient(url!, key!, { auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })
  : null;

// Refresh the session only while the app is in the foreground.
if (supabase) {
  AppState.addEventListener("change", (s) => (s === "active" ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh()));
}
