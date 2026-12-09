import { authMessage } from "@alo/sync";
import { router, Stack } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Icon } from "@/components/brand";
import { Group } from "@/components/list";
import { useAccount } from "@/lib/account";
import { supabase } from "@/lib/supabase";
import { serif, useColours } from "@/lib/theme";

const ago = (t: number) => {
  const s = Math.round((Date.now() - t) / 1000);
  return s < 60 ? "just now" : s < 3600 ? `${Math.round(s / 60)} min ago` : `${Math.round(s / 3600)} h ago`;
};

/** Account, presented as a native sheet: sign in, create an account, or see sync status. */
export default function AccountScreen() {
  const c = useColours();
  const { enabled, session, sync, lastSynced, syncNow } = useAccount();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "error" | "info"; text: string } | null>(null);

  async function submit() {
    if (!supabase) return;
    if (!email.includes("@")) return setMsg({ kind: "error", text: "Enter the email you use for Àlọ́." });
    if (password.length < 8) return setMsg({ kind: "error", text: "Use a password of at least 8 characters." });
    setBusy(true);
    setMsg(null);
    const res = mode === "in"
      ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
      : await supabase.auth.signUp({ email: email.trim(), password, options: { data: { display_name: name.trim() || undefined } } });
    setBusy(false);
    if (res.error) return setMsg({ kind: "error", text: authMessage(res.error) });
    if (mode === "up" && !res.data.session) setMsg({ kind: "info", text: `We sent a link to ${email.trim()}. Open it, then sign in here.` });
  }

  const input = [s.input, { color: c.ink }];
  const header = <Stack.Screen options={{ title: session ? "Account" : mode === "in" ? "Sign In" : "Create Account", headerRight: () => (
    <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button"><Text style={{ color: c.clay, fontSize: 17, fontWeight: "600" }}>Done</Text></Pressable>
  ) }} />;

  if (!enabled) return (
    <View style={{ flex: 1, backgroundColor: c.paper, padding: 20 }}>{header}
      <Text style={{ color: c.ink2, fontSize: 16, lineHeight: 22 }}>Accounts aren't switched on in this test build yet. Your reading is saved on this phone.</Text>
    </View>
  );

  if (session) {
    const display = (session.user.user_metadata?.display_name as string | undefined) ?? session.user.email ?? "";
    return (
      <ScrollView style={{ backgroundColor: c.paper }} contentContainerStyle={{ paddingVertical: 20 }}>{header}
        <Group inset={16}>
          <View style={s.row}>
            <View style={[s.avatar, { backgroundColor: c.sand }]}><Text style={{ color: c.ink, fontWeight: "700", fontSize: 17 }}>{display.slice(0, 1).toUpperCase()}</Text></View>
            <View style={{ flex: 1 }}><Text style={[s.strong, { color: c.ink }]} numberOfLines={1}>{display}</Text><Text style={{ color: c.ink3, fontSize: 14 }} numberOfLines={1}>{session.user.email}</Text></View>
          </View>
          <Pressable onPress={() => void syncNow()} style={s.row} accessibilityRole="button" accessibilityLabel="Sync now">
            <Icon name={sync === "offline" ? "wifiOff" : "check"} size={20} color={sync === "offline" ? c.ink3 : c.palm} />
            <Text style={{ flex: 1, color: c.ink, fontSize: 16 }} accessibilityLiveRegion="polite">
              {sync === "syncing" ? "Syncing…" : sync === "offline" ? "Offline. Changes will sync later." : lastSynced ? `Synced ${ago(lastSynced)}` : "Your place syncs with the web."}
            </Text>
            <Text style={{ color: c.clay, fontSize: 16 }}>Sync Now</Text>
          </Pressable>
        </Group>
        <View style={{ marginTop: 28 }}>
          <Group inset={16}>
            <Pressable onPress={() => void supabase?.auth.signOut()} style={[s.row, { justifyContent: "center" }]} accessibilityRole="button">
              <Text style={{ color: c.clay, fontSize: 17 }}>Sign Out</Text>
            </Pressable>
          </Group>
        </View>
        <Text style={[s.footnote, { color: c.ink3 }]}>Signing out keeps your reading on this phone.</Text>
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.paper }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {header}
      <ScrollView contentContainerStyle={{ paddingVertical: 16 }} keyboardShouldPersistTaps="handled">
        <Text style={[s.lead, { color: c.ink2 }]}>Keep your place in every book across your phone and the web.</Text>
        <View style={[s.seg, { backgroundColor: c.fill }]} accessibilityRole="tablist">
          {(["in", "up"] as const).map((m) => (
            <Pressable key={m} onPress={() => { setMode(m); setMsg(null); }} style={[s.segItem, mode === m && { backgroundColor: c.card }]} accessibilityRole="tab" accessibilityState={{ selected: mode === m }}>
              <Text style={{ fontSize: 14, fontWeight: "600", color: mode === m ? c.ink : c.ink2 }}>{m === "in" ? "Sign In" : "Create Account"}</Text>
            </Pressable>
          ))}
        </View>
        <Group inset={16}>
          {[
            ...(mode === "up" ? [<TextInput key="n" style={input} value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={c.ink3} textContentType="givenName" autoComplete="given-name" accessibilityLabel="Your name" />] : []),
            <TextInput key="e" style={input} value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor={c.ink3} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} textContentType="emailAddress" autoComplete="email" accessibilityLabel="Email" />,
            <TextInput key="p" style={input} value={password} onChangeText={setPassword} placeholder={mode === "up" ? "Password (8 or more characters)" : "Password"} placeholderTextColor={c.ink3} secureTextEntry textContentType={mode === "up" ? "newPassword" : "password"} autoComplete={mode === "up" ? "new-password" : "current-password"} accessibilityLabel="Password" onSubmitEditing={submit} returnKeyType="go" />,
          ]}
        </Group>
        {msg && (
          <Text style={[s.msg, { color: c.ink, borderColor: msg.kind === "error" ? c.clay : c.palm, backgroundColor: c.card }]} accessibilityRole={msg.kind === "error" ? "alert" : "text"} accessibilityLiveRegion="assertive">{msg.text}</Text>
        )}
        <Pressable onPress={submit} disabled={busy} style={({ pressed }) => [s.button, { backgroundColor: c.ink, opacity: busy ? 0.6 : pressed ? 0.85 : 1 }]} accessibilityRole="button">
          {busy ? <ActivityIndicator color={c.paper} /> : <Text style={[s.buttonText, { color: c.paper }]}>{mode === "in" ? "Sign In" : "Create Account"}</Text>}
        </Pressable>
        <Text style={[s.footnote, { color: c.ink3 }]}>You don't need an account to read.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, minHeight: 52, paddingVertical: 8 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  strong: { fontSize: 17, fontWeight: "600" },
  lead: { fontSize: 16, lineHeight: 22, marginHorizontal: 20, marginBottom: 16 },
  seg: { flexDirection: "row", borderRadius: 9, padding: 2, marginHorizontal: 16, marginBottom: 16 },
  segItem: { flex: 1, alignItems: "center", paddingVertical: 7, borderRadius: 7 },
  input: { fontSize: 17, paddingHorizontal: 16, minHeight: 50 },
  msg: { marginHorizontal: 16, marginTop: 14, padding: 12, borderLeftWidth: 3, borderRadius: 8, fontSize: 15, lineHeight: 20, overflow: "hidden" },
  button: { height: 50, borderRadius: 12, alignItems: "center", justifyContent: "center", marginHorizontal: 16, marginTop: 18 },
  buttonText: { fontSize: 17, fontWeight: "600" },
  footnote: { fontSize: 13, marginHorizontal: 20, marginTop: 12 },
});
