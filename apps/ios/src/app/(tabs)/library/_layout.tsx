import { Stack } from "expo-router";
import { serif, useColours } from "@/lib/theme";

export default function LibraryStack() {
  const c = useColours();
  return (
    <Stack screenOptions={{
      headerLargeTitleEnabled: true,
      headerShadowVisible: false,
      headerLargeTitleShadowVisible: false,
      headerStyle: { backgroundColor: c.paper },
      headerLargeTitleStyle: { fontFamily: serif.semibold, color: c.ink },
      headerTitleStyle: { color: c.ink },
      contentStyle: { backgroundColor: c.paper },
    }}>
      <Stack.Screen name="index" options={{ title: "Library" }} />
    </Stack>
  );
}
