import { getBook } from "@alo/catalogue";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { BookRow, Group } from "@/components/list";
import { OfflineNote } from "@/components/offline";
import { useAccount } from "@/lib/account";
import { usePrefs } from "@/lib/prefs";
import { useColours } from "@/lib/theme";

const VIEWS = ["All", "Finished"] as const;

export default function Library() {
  const c = useColours();
  const { prefs, setSettings } = usePrefs();
  const { enabled, session } = useAccount();
  const [view, setView] = useState<(typeof VIEWS)[number]>("All");
  const all = Object.values(prefs.progress).sort((a, b) => b.updatedAt - a.updatedAt);
  const shown = (view === "Finished" ? all.filter((p) => p.status === "finished") : all).map((p) => getBook(p.bookId)).filter((b) => !!b);

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: c.paper }} contentContainerStyle={{ paddingTop: 8, paddingBottom: 40 }}>
      <OfflineNote />
      {enabled && !session && (
        <Pressable onPress={() => router.push("/account")} accessibilityRole="button" style={{ marginHorizontal: 16, marginBottom: 16, padding: 14, borderRadius: 12, backgroundColor: c.card, flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Text style={{ flex: 1, color: c.ink, fontSize: 15 }}>Sign in to keep your place on every device</Text>
          <Text style={{ color: c.clay, fontSize: 15, fontWeight: "600" }}>Sign In</Text>
        </Pressable>
      )}

      <View accessibilityRole="tablist" style={{ marginHorizontal: 16, marginBottom: 14, padding: 2, borderRadius: 9, backgroundColor: c.fill, flexDirection: "row" }}>
        {VIEWS.map((v) => (
          <Pressable key={v} onPress={() => setView(v)} accessibilityRole="tab" accessibilityState={{ selected: view === v }}
            style={{ flex: 1, paddingVertical: 7, borderRadius: 7, alignItems: "center", backgroundColor: view === v ? c.card : "transparent" }}>
            <Text style={{ color: c.ink, fontSize: 14, fontWeight: view === v ? "600" : "500" }}>{v}</Text>
          </Pressable>
        ))}
      </View>

      {shown.length ? <Group>{shown.map((b) => <BookRow key={b.id} book={b} />)}</Group> : (
        <View style={{ marginHorizontal: 16, padding: 16, borderRadius: 12, backgroundColor: c.card }}>
          <Text style={{ color: c.ink2, fontSize: 16, lineHeight: 22 }}>
            {view === "Finished" ? "Stories you finish appear here. Reach “The end” of a folktale to mark it." : "Books you start appear here."}
          </Text>
        </View>
      )}

      <Text style={{ color: c.ink3, fontSize: 13, marginTop: 28, marginBottom: 8, marginHorizontal: 32 }}>STORAGE AND DATA</Text>
      <Group inset={16}>
        <Setting title="Download on Wi-Fi only" sub="Never use your data bundle for narration downloads" value={prefs.settings.wifiOnly} onChange={(v) => setSettings({ wifiOnly: v })} />
        <Setting title="Data saver audio" sub="About half the size, voices stay clear. Applies when narration arrives." value={prefs.settings.dataSaver} onChange={(v) => setSettings({ dataSaver: v })} />
      </Group>
      <Text style={{ color: c.ink3, fontSize: 13, lineHeight: 18, marginTop: 8, marginHorizontal: 32 }}>
        Every story's text is already on your phone, so it reads without a connection.
      </Text>
    </ScrollView>
  );
}

function Setting({ title, sub, value, onChange }: { title: string; sub: string; value: boolean; onChange: (v: boolean) => void }) {
  const c = useColours();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingVertical: 11, minHeight: 56 }}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.ink, fontSize: 16 }}>{title}</Text>
        <Text style={{ color: c.ink3, fontSize: 13, lineHeight: 17, marginTop: 2 }}>{sub}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={title} trackColor={{ true: c.palm }} />
    </View>
  );
}
