import { folktales } from "@alo/catalogue";
import { ScrollView, Text } from "react-native";
import { BookRow, Group } from "@/components/list";
import { useColours } from "@/lib/theme";

export default function Tonight() {
  const c = useColours();
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: c.paper }}>
      <Text style={{ color: c.ink2, fontSize: 16, lineHeight: 22, marginHorizontal: 20, marginVertical: 12 }}>
        Àlọ́ Folktales: short traditional stories for the evening, retold in new words. Every one is free.
      </Text>
      <Group>{folktales.map((b) => <BookRow key={b.id} book={b} />)}</Group>
    </ScrollView>
  );
}
