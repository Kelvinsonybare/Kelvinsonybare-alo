import { useNetworkState } from "expo-network";
import { Text, View } from "react-native";
import { useColours } from "@/lib/theme";
import { Icon } from "./brand";

/** A quiet note when the phone has no connection. Every story's text is on the phone, so reading carries on. */
export function OfflineNote() {
  const c = useColours();
  const net = useNetworkState();
  if (net.isInternetReachable !== false && net.isConnected !== false) return null;
  return (
    <View accessibilityRole="alert" style={{ marginHorizontal: 16, marginBottom: 14, padding: 12, borderRadius: 12, backgroundColor: c.fill, flexDirection: "row", alignItems: "center", gap: 10 }}>
      <Icon name="wifiOff" size={18} color={c.ink2} />
      <Text style={{ flex: 1, color: c.ink2, fontSize: 14, lineHeight: 19 }}>You're offline. Stories still open, and your place syncs when you're back.</Text>
    </View>
  );
}
