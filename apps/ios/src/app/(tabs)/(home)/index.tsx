import { books, folktales, getBook } from "@alo/catalogue";
import { Link, router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Cover, Icon } from "@/components/brand";
import { BookRow, coverLabel, Group, SectionTitle } from "@/components/list";
import { OfflineNote } from "@/components/offline";
import { usePrefs } from "@/lib/prefs";
import { useColours } from "@/lib/theme";

export default function Home() {
  const c = useColours();
  const { prefs } = usePrefs();
  const last = Object.values(prefs.progress).sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const lastBook = last && getBook(last.bookId);
  const lastCh = lastBook?.chapters.find((ch) => ch.id === last.chapterId);
  const start = folktales[0];

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: c.paper }} contentContainerStyle={{ paddingBottom: 40 }}>
      <OfflineNote />
      {lastBook && lastCh ? (
          <Pressable onPress={() => router.push(`/read/${lastBook.id}/${lastCh.id}`)} style={[s.card, { backgroundColor: c.card }]} accessibilityRole="link" accessibilityHint="Opens the reader where you left off">
            <Cover coverKey={lastBook.coverKey} width={56} label={coverLabel(lastBook)} />
            <View style={{ flex: 1 }}>
              <Text style={[s.small, { color: c.ink3 }]}>Continue reading</Text>
              <Text style={[s.strong, { color: c.ink }]} numberOfLines={1}>{lastBook.title}</Text>
              <Text style={[s.small, { color: c.ink3 }]}>Chapter {lastCh.n} of {lastBook.chapters.length} · {lastCh.title}</Text>
              <View style={[s.bar, { backgroundColor: c.hairline }]}><View style={{ width: `${(lastCh.n / lastBook.chapters.length) * 100}%`, height: 3, backgroundColor: c.clay }} /></View>
            </View>
          </Pressable>
      ) : (
          <Pressable onPress={() => router.push(`/book/${start.id}`)} style={[s.card, { backgroundColor: c.card }]} accessibilityRole="link">
            <Cover coverKey={start.coverKey} width={56} label={coverLabel(start)} />
            <View style={{ flex: 1 }}>
              <Text style={[s.small, { color: c.ink3 }]}>Start here, it's free</Text>
              <Text style={[s.strong, { color: c.ink }]}>{start.title}</Text>
              <Text style={[s.small, { color: c.ink3 }]}>A Yoruba folktale about clever words and greed</Text>
            </View>
            <Icon name="chevR" size={14} color={c.ink3} />
          </Pressable>
      )}

      <SectionTitle action={<Link href="/tonight" style={{ color: c.clay, fontSize: 16 }}>See all</Link>}>Àlọ́ Folktales</SectionTitle>
      <Group>{folktales.map((b) => <BookRow key={b.id} book={b} />)}</Group>

      <SectionTitle>New from Nigerian authors</SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 16 }}>
        {books.map((b) => (
            <Pressable key={b.id} onPress={() => router.push(`/book/${b.id}`)} style={{ width: 112 }} accessibilityRole="link" accessibilityLabel={`${b.title} by ${b.author}`}>
              <Cover coverKey={b.coverKey} width={112} />
              <Text style={[s.shelfTitle, { color: c.ink }]} numberOfLines={2}>{b.title}</Text>
              <Text style={[s.small, { color: c.ink3 }]} numberOfLines={1}>{b.author}</Text>
            </Pressable>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: 14, marginHorizontal: 16, marginTop: 8, padding: 12, borderRadius: 14 },
  small: { fontSize: 13 },
  strong: { fontSize: 16, fontWeight: "600", marginVertical: 1 },
  bar: { height: 3, borderRadius: 2, overflow: "hidden", marginTop: 10 },
  shelfTitle: { fontSize: 13, fontWeight: "600", marginTop: 8, lineHeight: 17 },
});
