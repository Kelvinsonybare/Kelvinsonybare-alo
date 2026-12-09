import { router, Stack } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Icon } from "@/components/brand";
import { useAccount } from "@/lib/account";
import { serif, useColours } from "@/lib/theme";

export default function HomeStack() {
  const c = useColours();
  const { enabled, session } = useAccount();
  const who = (session?.user.user_metadata?.display_name as string | undefined) ?? session?.user.email;
  const accountButton = () => enabled ? (
    <Pressable onPress={() => router.push("/account")} accessibilityRole="button" accessibilityLabel={session ? "Your account" : "Sign in"} hitSlop={8}>
      <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: c.sand, alignItems: "center", justifyContent: "center" }}>
        {session ? <Text style={{ color: c.ink, fontWeight: "700" }}>{(who ?? "?").slice(0, 1).toUpperCase()}</Text> : <Icon name="user" size={18} color={c.ink} />}
      </View>
    </Pressable>
  ) : null;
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
      <Stack.Screen name="index" options={{ title: "Home", headerRight: accountButton }} />
    </Stack>
  );
}
