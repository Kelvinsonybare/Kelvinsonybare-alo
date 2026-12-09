import { getBook } from "@alo/catalogue";
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useAccount } from "@/lib/account";
import { BookRow, Group } from "@/components/list";
import { usePrefs } from "@/lib/prefs";
import { useColours } from "@/lib/theme";

export default function Library() {
  const c = useColours();
  const { prefs } = usePrefs();
  const { enabled, session } = useAccount();
  const items = Object.values(prefs.progress).sort((a, b) => b.updatedAt - a.updatedAt).map((p) => getBook(p.bookId)).filter((b) => !!b);
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: c.paper }} contentContainerStyle={{ paddingTop: 8 }}>
      {enabled && !session && (
        <Pressable onPress={() => router.push("/account")} accessibilityRole="button" style={{ marginHorizontal: 16, marginBottom: 16, padding: 14, borderRadius: 12, backgroundColor: c.card, flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Text style={{ flex: 1, color: c.ink, fontSize: 15 }}>Sign in to keep your place on every device</Text>
          <Text style={{ color: c.clay, fontSize: 15, fontWeight: "600" }}>Sign In</Text>
        </Pressable>
      )}
      {items.length ? <Group>{items.map((b) => <BookRow key={b.id} book={b} />)}</Group> : (
        <View style={{ marginHorizontal: 16, padding: 16, borderRadius: 12, backgroundColor: c.card }}>
          <Text style={{ color: c.ink2, fontSize: 16, lineHeight: 22 }}>Books you start appear here. Downloads for offline reading arrive in a later build.</Text>
        </View>
      )}
    </ScrollView>
  );
}
