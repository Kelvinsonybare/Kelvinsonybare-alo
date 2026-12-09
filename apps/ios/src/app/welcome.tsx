import { languages, type Lang } from "@alo/catalogue";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon, Mark } from "@/components/brand";
import { Group } from "@/components/list";
import { usePrefs } from "@/lib/prefs";
import { serif, useColours } from "@/lib/theme";

/** First launch: languages before anything else. A Settings-style multi-select list. */
export default function Welcome() {
  const c = useColours();
  const { setLanguages } = usePrefs();
  const [picked, setPicked] = useState<Lang[]>(["en"]);
  const toggle = (code: Lang) => setPicked((p) => (p.includes(code) ? p.filter((x) => x !== code) : [...p, code]));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
      <ScrollView contentContainerStyle={{ paddingTop: 24, paddingBottom: 24 }}>
        <View style={{ paddingHorizontal: 20 }}>
          <Mark size={34} />
          <Text style={[s.title, { color: c.ink }]} accessibilityRole="header">Which languages do you read or listen in?</Text>
          <Text style={[s.body, { color: c.ink2 }]}>We'll show books and narrators in these first. You can change this any time.</Text>
        </View>
        <View style={{ marginTop: 24 }}>
          <Group inset={16}>
            {languages.map((l) => {
              const on = picked.includes(l.code);
              return (
                <Pressable key={l.code} onPress={() => toggle(l.code)} style={({ pressed }) => [s.row, pressed && { backgroundColor: c.fill }]}
                  accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={`${l.name}, ${l.greeting}`}>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.name, { color: c.ink }]}>{l.name}</Text>
                    <Text style={[s.greet, { color: c.ink3 }]}>{l.greeting}</Text>
                  </View>
                  {on && <Icon name="check" size={20} color={c.clay} />}
                </Pressable>
              );
            })}
          </Group>
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}>
        <Pressable onPress={() => setLanguages(picked)} disabled={!picked.length} accessibilityRole="button"
          style={({ pressed }) => [s.button, { backgroundColor: c.ink, opacity: !picked.length ? 0.4 : pressed ? 0.85 : 1 }]}>
          <Text style={[s.buttonText, { color: c.paper }]}>
            {picked.length ? `Continue with ${picked.length} ${picked.length === 1 ? "language" : "languages"}` : "Pick at least one"}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  title: { fontFamily: serif.semibold, fontSize: 30, lineHeight: 34, marginTop: 28, letterSpacing: -0.5 },
  body: { fontSize: 16, lineHeight: 22, marginTop: 10 },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 11, minHeight: 56 },
  name: { fontSize: 17, fontWeight: "600" },
  greet: { fontSize: 14, marginTop: 1 },
  button: { height: 50, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  buttonText: { fontSize: 17, fontWeight: "600" },
});
