import { estimatedMinutes, getBook, languages } from "@alo/catalogue";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Cover, Icon } from "@/components/brand";
import { coverLabel, Group, SectionTitle } from "@/components/list";
import { serif, useColours } from "@/lib/theme";

const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

export default function BookScreen() {
  const c = useColours();
  const { id } = useLocalSearchParams<{ id: string }>();
  const book = getBook(id);
  if (!book) return <Text style={{ margin: 20, color: c.ink }}>Book not found.</Text>;
  const first = book.chapters[0];
  const free = book.chapters.filter((ch) => ch.free).length;
  const langNames = book.languages.map((code) => languages.find((l) => l.code === code)?.name ?? code);
  const info: [string, string, string][] = [
    book.kind === "folktale" ? ["LENGTH", `${estimatedMinutes(book)} min`, "estimated"] : ["PAGES", String(book.pages ?? "–"), "ebook"],
    ["CHAPTERS", String(book.chapters.length), book.kind === "folktale" ? "parts" : `${free} free`],
    ["LANGUAGE", book.languages[0].toUpperCase(), langNames.length > 1 ? `+ ${langNames.slice(1).join(", ")}` : langNames[0]],
    ["NARRATOR", "—", "not recorded"],
  ];

  return (
    <ScrollView style={{ backgroundColor: c.paper }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Stack.Screen options={{ title: "" }} />
      <View style={s.head}>
        <Cover coverKey={book.coverKey} width={120} label={coverLabel(book)} />
        <View style={{ flex: 1, paddingTop: 2 }}>
          {book.series && <Text style={[s.small, { color: c.ink3 }]}>{book.series.name} · {book.series.number}</Text>}
          <Text style={[s.title, { color: c.ink }]} accessibilityRole="header">{book.title}</Text>
          <Text style={[s.author, { color: c.clay }]}>{book.author}</Text>
          <Text style={[s.small, { color: c.ink3, marginTop: 4 }]}>{book.genre}{book.sample ? " · Sample title" : ""}</Text>
        </View>
      </View>

      <View style={s.buttons}>
          <Pressable onPress={() => router.push(`/read/${book.id}/${first.id}`)} style={({ pressed }) => [s.btn, { backgroundColor: c.ink, opacity: pressed ? 0.85 : 1 }]} accessibilityRole="button">
            <Icon name="book" size={19} color={c.paper} /><Text style={[s.btnText, { color: c.paper }]}>Read</Text>
          </Pressable>
        <Pressable disabled style={[s.btn, { backgroundColor: c.fill }]} accessibilityRole="button" accessibilityState={{ disabled: true }} accessibilityHint="Narration hasn't been recorded yet">
          <Icon name="headphones" size={19} color={c.ink3} /><Text style={[s.btnText, { color: c.ink3 }]}>Listen</Text>
        </Pressable>
      </View>

      <View style={[s.strip, { borderColor: c.hairline }]}>
        {info.map(([k, v, sub], i) => (
          <View key={k} style={[s.cell, i > 0 && { borderLeftWidth: StyleSheet.hairlineWidth, borderColor: c.hairline }]} accessible accessibilityLabel={`${k.toLowerCase()}: ${v === "—" ? "" : v} ${sub}`}>
            <Text style={[s.k, { color: c.ink3 }]}>{k}</Text>
            <Text style={[s.v, { color: c.ink }]}>{v}</Text>
            <Text style={[s.sub, { color: c.ink3 }]} numberOfLines={1}>{sub}</Text>
          </View>
        ))}
      </View>

      <Text style={[s.about, { color: c.ink2 }]}>{book.description}</Text>

      <SectionTitle action={<Text style={{ color: c.ink3, fontSize: 13 }}>{book.chapters.length}</Text>}>{book.kind === "folktale" ? "Parts" : "Chapters"}</SectionTitle>
      <Group inset={44}>
        {book.chapters.map((ch) => {
          const row = (
            <View style={s.chRow}>
              <Text style={[s.n, { color: c.ink3 }]}>{ch.n}</Text>
              <Text style={[s.chTitle, { color: ch.paragraphs ? c.ink : c.ink3 }]} numberOfLines={1}>{ch.title}</Text>
              {ch.free ? <Text style={[s.free, { color: c.palm, backgroundColor: c.palmTint }]}>Free</Text>
                : <Text style={{ color: c.ink3, fontSize: 13 }}>{book.priceNaira ? naira(book.priceNaira) : ""}</Text>}
            </View>
          );
          return ch.paragraphs ? (
            <Pressable key={ch.id} onPress={() => router.push(`/read/${book.id}/${ch.id}`)} style={({ pressed }) => (pressed ? { backgroundColor: c.fill } : undefined)} accessibilityRole="link">{row}</Pressable>
          ) : <View key={ch.id} accessibilityHint="Not in the test build">{row}</View>;
        })}
      </Group>
      {book.kind === "book" && (
        <Text style={[s.note, { color: c.ink3 }]}>
          First {free} chapters free, then {book.priceNaira ? naira(book.priceNaira) : "a one-off price"} to keep, or included in Àlọ́ Pass. In this test build, purchases are simulated and only the opening chapter has text.
        </Text>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: "row", gap: 16, paddingHorizontal: 20, paddingTop: 8 },
  title: { fontFamily: serif.semibold, fontSize: 25, lineHeight: 29, marginTop: 2 },
  author: { fontSize: 16, fontWeight: "500", marginTop: 6 },
  small: { fontSize: 13 },
  buttons: { flexDirection: "row", gap: 10, paddingHorizontal: 20, marginTop: 20 },
  btn: { flex: 1, height: 50, borderRadius: 12, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  btnText: { fontSize: 16, fontWeight: "600" },
  strip: { flexDirection: "row", marginHorizontal: 20, marginTop: 20, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 10 },
  cell: { flex: 1, alignItems: "center", paddingHorizontal: 2 },
  k: { fontSize: 10, fontWeight: "600", letterSpacing: 0.4 },
  v: { fontSize: 17, fontWeight: "700", marginTop: 2 },
  sub: { fontSize: 11.5 },
  about: { fontSize: 16, lineHeight: 23, marginHorizontal: 20, marginTop: 16 },
  chRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, minHeight: 46 },
  n: { width: 16, fontSize: 13 },
  chTitle: { flex: 1, fontSize: 16, fontWeight: "500" },
  free: { fontSize: 11, fontWeight: "600", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: "hidden" },
  note: { fontSize: 13, lineHeight: 18, marginHorizontal: 20, marginTop: 10 },
});
