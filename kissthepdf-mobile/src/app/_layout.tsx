import "@/lib/polyfills";
import { getLocales } from "expo-localization";
import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { setFormatLocale } from "@/kit/format";
import { clearResults } from "@/lib/files";
import { loadPrefs } from "@/lib/prefs";
import { AppThemeProvider, useTheme } from "@/theme/theme";
import { FONT } from "@/theme/tokens";

SplashScreen.preventAutoHideAsync().catch(() => {});
setFormatLocale(getLocales()[0]?.languageTag);

function Navigator() {
  const c = useTheme();
  const nav = c.scheme === "dark" ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...nav, colors: { ...nav.colors, background: c.bg, card: c.bg, text: c.ink, primary: c.accent, border: c.borderSubtle } }}>
      <StatusBar style={c.scheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.bg },
          headerTintColor: c.ink,
          headerTitleStyle: { fontFamily: FONT.displayBold, fontSize: 17, color: c.ink },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
          contentStyle: { backgroundColor: c.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="tool/[id]" options={{ title: "" }} />
        <Stack.Screen name="category/[id]" options={{ title: "" }} />
        <Stack.Screen name="incoming" options={{ title: "Open a file" }} />
        <Stack.Screen name="dev-selftest" options={{ title: "Self-test" }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Results from an earlier session were only staged for sharing; don't let them pile up.
    clearResults();
    loadPrefs().finally(() => {
      setReady(true);
      SplashScreen.hideAsync().catch(() => {});
      // Development only: the on-device self-test runs when its trigger file is present.
      if (__DEV__) {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const dev = require("@/dev/selftest") as typeof import("@/dev/selftest");
        const goto = dev.selfTestGoto();
        if (dev.selfTestRequested()) setTimeout(() => router.push("/dev-selftest"), 500);
        else if (goto) setTimeout(() => router.push(goto as never), 500);
      }
    });
  }, []);
  if (!ready) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppThemeProvider>
        <Navigator />
      </AppThemeProvider>
    </GestureHandlerRootView>
  );
}
