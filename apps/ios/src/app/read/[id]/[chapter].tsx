import { getBook } from "@alo/catalogue";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "@/components/brand";
import { usePrefs } from "@/lib/prefs";
import { serif, useColours } from "@/lib/theme";

/** Reading view, presented full screen. Audio and read-along arrive in milestone 3. */
export default function Reader() {
  const c = useColours();
  const { id, chapter } = useLocalSearchParams<{ id: string; chapter: string }>();
  const book = getBook(id)!;
  const i = book.chapters.findIndex((ch) => ch.id === chapter);
  const ch = book.chapters[i];
  const prev = book.chapters[i - 1];
  const next = book.chapters[i + 1]?.paragraphs ? book.chapters[i + 1] : undefined;
  const { saveProgress } = usePrefs();
  useEffect(() => { saveProgress({ bookId: id, chapterId: chapter, paragraph: 0, mode: "read" }); }, [id, chapter, saveProgress]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }} edges={["top"]}>
      <View style={[s.bar, { borderColor: c.hairline }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close"><Icon name="chevD" size={26} color={c.clay} /></Pressable>
        <Text style={[s.barTitle, { color: c.ink3 }]} numberOfLines={1}>{book.title}</Text>
        <View style={{ width: 26 }} />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 28, paddingBottom: 60 }}>
        <Text style={[s.kicker, { color: c.ink3 }]}>{book.kind === "folktale" ? "PART" : "CHAPTER"} {ch?.n}</Text>
        <Text style={[s.chTitle, { color: c.ink }]} accessibilityRole="header">{ch?.title}</Text>
        {ch?.paragraphs?.map((p, k) => <Text key={k} style={[s.p, { color: c.ink }]}>{p}</Text>)}
        <View style={[s.nav, { borderColor: c.hairline }]}>
          {prev?.paragraphs ? <Pressable onPress={() => router.replace(`/read/${id}/${prev.id}`)} accessibilityRole="link" style={{ flexShrink: 1 }}><Text style={[s.navLink, { color: c.clay }]}>← {prev.title}</Text></Pressable> : <View />}
          {next ? <Pressable onPress={() => router.replace(`/read/${id}/${next.id}`)} accessibilityRole="link" style={{ flexShrink: 1 }}><Text style={[s.navLink, { color: c.clay, textAlign: "right" }]}>{next.title} →</Text></Pressable>
            : <Pressable onPress={() => router.back()}><Text style={[s.navLink, { color: c.clay }]}>{book.kind === "folktale" ? "The end" : "End of sample"}</Text></Pressable>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, height: 48, borderBottomWidth: StyleSheet.hairlineWidth },
  barTitle: { fontSize: 14, fontWeight: "500", flex: 1, textAlign: "center", marginHorizontal: 12 },
  kicker: { fontSize: 12, fontWeight: "600", letterSpacing: 1 },
  chTitle: { fontFamily: serif.semibold, fontSize: 28, marginTop: 4, marginBottom: 18 },
  p: { fontFamily: serif.regular, fontSize: 20, lineHeight: 32, marginBottom: 18 },
  nav: { flexDirection: "row", justifyContent: "space-between", gap: 16, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 18, marginTop: 24 },
  navLink: { fontSize: 16, fontWeight: "500", flexShrink: 1 },
});
