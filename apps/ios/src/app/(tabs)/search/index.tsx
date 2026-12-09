import { catalogue } from "@alo/catalogue";
import { Stack } from "expo-router";
import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { BookRow, Group } from "@/components/list";
import { useColours } from "@/lib/theme";

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default function Search() {
  const c = useColours();
  const [q, setQ] = useState("");
  const results = q.trim() ? catalogue.filter((b) => fold(`${b.title} ${b.author} ${b.genre}`).includes(fold(q.trim()))) : catalogue;
  return (
    <>
      <Stack.Screen options={{ headerSearchBarOptions: { placeholder: "Books, authors, genres", onChangeText: (e) => setQ(e.nativeEvent.text), hideWhenScrolling: false } }} />
      <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: c.paper }} contentContainerStyle={{ paddingVertical: 8 }}>
        {results.length ? <Group>{results.map((b) => <BookRow key={b.id} book={b} />)}</Group>
          : <Text style={{ color: c.ink2, marginHorizontal: 20, fontSize: 16 }}>No books match “{q}”.</Text>}
        <Text style={{ color: c.ink3, fontSize: 13, marginHorizontal: 20, marginTop: 12 }}>Tone marks are optional: “ijapa” finds Ìjàpá.</Text>
      </ScrollView>
    </>
  );
}
