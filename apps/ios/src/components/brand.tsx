import { icons, markSvg, type IconName } from "@alo/brand";
import { Image } from "expo-image";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { SvgXml } from "react-native-svg";
import { serif, useColours } from "@/lib/theme";

const covers: Record<string, number> = {
  ijapa: require("../../assets/covers/ijapa.png"),
  "sun-and-moon": require("../../assets/covers/sun-and-moon.png"),
  salt: require("../../assets/covers/salt.png"),
  danfo: require("../../assets/covers/danfo.png"),
  harmattan: require("../../assets/covers/harmattan.png"),
  lagoon: require("../../assets/covers/lagoon.png"),
  kola: require("../../assets/covers/kola.png"),
  okada: require("../../assets/covers/okada.png"),
};

/** A book cover: small corners, a real shadow, like a printed book. */
export function Cover({ coverKey, width, label, style }: { coverKey: string; width: number; label?: string; style?: ViewStyle }) {
  return (
    <View style={[s.coverShadow, { width, height: width * 1.5 }, style]} accessible={!!label} accessibilityRole={label ? "image" : undefined} accessibilityLabel={label} importantForAccessibility={label ? "yes" : "no-hide-descendants"}>
      <Image source={covers[coverKey]} style={s.cover} contentFit="cover" transition={0} />
    </View>
  );
}

export function Mark({ size = 28, moon, cut }: { size?: number; moon?: string; cut?: string }) {
  const c = useColours();
  return <SvgXml xml={markSvg(moon ?? c.ink, cut ?? c.paper)} width={size} height={size * 1.04} accessibilityElementsHidden />;
}

export function Icon({ name, size = 22, color }: { name: IconName; size?: number; color?: string }) {
  const c = useColours();
  const xml = `<svg viewBox="0 0 24 24" fill="none" stroke="${color ?? c.ink}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name].replace(/currentColor/g, color ?? c.ink)}</svg>`;
  return <SvgXml xml={xml} width={size} height={size} accessibilityElementsHidden />;
}

/**
 * The wordmark Àlọ́ in Fraunces. Fraunces can't stack tone marks, so the grave,
 * the dot below and the acute are drawn over their letters by hand.
 */
export function Wordmark({ size = 34, color }: { size?: number; color?: string }) {
  const c = useColours();
  const ink = color ?? c.ink;
  const mark = (rot: number, top: number, dx: number) => (
    <View style={{ position: "absolute", left: "50%", top: top * size, width: size * 0.085, height: size * 0.22, marginLeft: dx * size, backgroundColor: ink, borderRadius: size * 0.03, transform: [{ rotate: `${rot}deg` }] }} />
  );
  const letter = { fontFamily: serif.semibold, fontSize: size, lineHeight: size * 1.15, color: ink, letterSpacing: -0.02 * size };
  return (
    <View style={{ flexDirection: "row" }} accessible accessibilityRole="header" accessibilityLabel="Àlọ́">
      <View><Text style={letter}>A</Text>{mark(-40, 0.02, -0.07)}</View>
      <View><Text style={letter}>l</Text></View>
      <View>
        <Text style={letter}>o</Text>
        {mark(40, 0.2, -0.02)}
        <View style={{ position: "absolute", left: "50%", top: size * 1.02, width: size * 0.1, height: size * 0.1, marginLeft: -size * 0.05, borderRadius: size, backgroundColor: ink }} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  coverShadow: { borderRadius: 3, shadowColor: "#16151F", shadowOpacity: 0.28, shadowRadius: 8, shadowOffset: { width: 0, height: 5 }, backgroundColor: "#ddd" },
  cover: { flex: 1, borderRadius: 3 },
});
