import { Fraunces_400Regular, Fraunces_400Regular_Italic, Fraunces_600SemiBold, useFonts } from "@expo-google-fonts/fraunces";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { colour, colourDark } from "@alo/brand";
import { AccountProvider } from "@/lib/account";
import { usePrefs } from "@/lib/prefs";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const scheme = useColorScheme();
  const c = scheme === "dark" ? colourDark : colour;
  const [fontsLoaded] = useFonts({ Fraunces_400Regular, Fraunces_400Regular_Italic, Fraunces_600SemiBold });
  const { prefs } = usePrefs();
  const ready = fontsLoaded && prefs.loaded;
  useEffect(() => { if (ready) SplashScreen.hideAsync(); }, [ready]);
  if (!ready) return null;

  const base = scheme === "dark" ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, primary: c.clay, background: c.paper, card: c.paper, text: c.ink, border: c.hairline } };

  return (
    <ThemeProvider value={theme}>
      <AccountProvider>
      <Stack screenOptions={{ headerTintColor: c.clay, headerTitleStyle: { color: c.ink }, headerShadowVisible: false, headerStyle: { backgroundColor: c.paper }, contentStyle: { backgroundColor: c.paper } }}>
        <Stack.Protected guard={!!prefs.languages}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="book/[id]" options={{ title: "", headerBackButtonDisplayMode: "minimal" }} />
          <Stack.Screen name="read/[id]/[chapter]" options={{ presentation: "fullScreenModal", headerShown: false }} />
          <Stack.Screen name="account" options={{ presentation: "modal", headerShadowVisible: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!prefs.languages}>
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
      </AccountProvider>
    </ThemeProvider>
  );
}
