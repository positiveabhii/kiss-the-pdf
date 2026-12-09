import Constants from "expo-constants";
import { Stack } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { isPorted, TOOLS } from "@/registry/catalog";
import { setTheme, usePrefs, type ThemePref } from "@/lib/prefs";
import { useTheme } from "@/theme/theme";
import { Button, Card, Screen, Segmented, T } from "@/ui/primitives";

export default function Settings() {
  const c = useTheme();
  const { theme } = usePrefs();
  const ported = TOOLS.filter(isPorted).length;
  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <Screen>
        <T variant="display">Settings</T>
        <Card>
          <Segmented<ThemePref>
            label="Appearance"
            value={theme}
            onChange={setTheme}
            options={[
              { value: "system", label: "Match phone" },
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
          />
        </Card>
        <Card>
          <T variant="heading">Your files stay on your phone</T>
          <T variant="small">
            Every tool runs on this device. Files you open are read into the app, processed here, and the result is saved to the app&apos;s private cache until you share or save it. Nothing is uploaded: there is no server, no account, no analytics of our own, no tracking and no ads. On Android, the scanner, OCR and QR scanner use Google&apos;s ML Kit, which sends Google basic diagnostics (never your files).
          </T>
          <T variant="small">
            The app only goes online when you ask it to: opening a page on kissthepdf.space or claude.ai in your browser. Old results are cleared from the cache each time the app starts.
          </T>
        </Card>
        <Card>
          <T variant="heading">About</T>
          <T variant="small">
            KissThePDF {Constants.expoConfig?.version ?? ""} · {ported} tools in the app, {TOOLS.length} on the website. Free and open source under the MIT licence. No paywall, no watermark, no limits.
          </T>
          <View style={{ gap: 8 }}>
            <Button kind="secondary" title="Website" onPress={() => WebBrowser.openBrowserAsync("https://www.kissthepdf.space")} />
            <Button kind="secondary" title="Source code and contributing" onPress={() => WebBrowser.openBrowserAsync("https://github.com/positiveabhii/kiss-the-pdf")} />
          </View>
        </Card>
      </Screen>
    </SafeAreaView>
  );
}
