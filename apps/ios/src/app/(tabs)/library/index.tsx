import { getBook } from "@alo/catalogue";
import { ScrollView, Text, View } from "react-native";
import { BookRow, Group } from "@/components/list";
import { usePrefs } from "@/lib/prefs";
import { useColours } from "@/lib/theme";

export default function Library() {
  const c = useColours();
  const { prefs } = usePrefs();
  const items = Object.values(prefs.progress).sort((a, b) => b.updatedAt - a.updatedAt).map((p) => getBook(p.bookId)).filter((b) => !!b);
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: c.paper }} contentContainerStyle={{ paddingTop: 8 }}>
      {items.length ? <Group>{items.map((b) => <BookRow key={b.id} book={b} />)}</Group> : (
        <View style={{ marginHorizontal: 16, padding: 16, borderRadius: 12, backgroundColor: c.card }}>
          <Text style={{ color: c.ink2, fontSize: 16, lineHeight: 22 }}>Books you start appear here. Downloads for offline reading arrive in a later build.</Text>
        </View>
      )}
    </ScrollView>
  );
}
