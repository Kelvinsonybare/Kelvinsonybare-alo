import { estimatedMinutes, type Book } from "@alo/catalogue";
import { router } from "expo-router";
import { Children, type ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useColours } from "@/lib/theme";
import { Cover, Icon } from "./brand";

export const coverLabel = (b: Book) => `Cover of ${b.title} by ${b.author}`;

export function meta(b: Book) {
  return b.kind === "folktale" ? `${b.author} · about ${estimatedMinutes(b)} min` : `${b.author}${b.pages ? ` · ${b.pages} pages` : ""}`;
}

/** iOS inset grouped section: rounded card, hairlines inset past the leading content. */
export function Group({ children, inset = 68 }: { children: ReactNode; inset?: number }) {
  const c = useColours();
  return (
    <View style={[s.group, { backgroundColor: c.card }]}>
      {Children.toArray(children).map((child, i) => (
        <View key={i}>
          {i > 0 && <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.hairline, marginLeft: inset }} />}
          {child}
        </View>
      ))}
    </View>
  );
}

export function BookRow({ book }: { book: Book }) {
  const c = useColours();
  return (
    <Pressable onPress={() => router.push(`/book/${book.id}`)} style={({ pressed }) => [s.row, pressed && { backgroundColor: c.fill }]} accessibilityRole="link" accessibilityLabel={`${book.title}, ${meta(book)}`}>
        <Cover coverKey={book.coverKey} width={38} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[s.title, { color: c.ink }]} numberOfLines={1}>{book.title}</Text>
          <Text style={[s.sub, { color: c.ink3 }]} numberOfLines={1}>{meta(book)}</Text>
        </View>
        <Icon name="chevR" size={14} color={c.ink3} />
    </Pressable>
  );
}

export function SectionTitle({ children, action }: { children: string; action?: ReactNode }) {
  const c = useColours();
  return (
    <View style={s.sectionHead}>
      <Text style={[s.section, { color: c.ink }]} accessibilityRole="header">{children}</Text>
      {action}
    </View>
  );
}

const s = StyleSheet.create({
  group: { borderRadius: 12, overflow: "hidden", marginHorizontal: 16 },
  row: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingVertical: 10, minHeight: 64 },
  title: { fontSize: 16, fontWeight: "600" },
  sub: { fontSize: 13, marginTop: 2 },
  sectionHead: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: 20, marginTop: 28, marginBottom: 10 },
  section: { fontSize: 20, fontWeight: "700", letterSpacing: -0.3 },
});
