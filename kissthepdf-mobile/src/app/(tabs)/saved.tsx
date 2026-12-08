import { Stack } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getTool } from "@/registry/catalog";
import { clearRecent, usePrefs } from "@/lib/prefs";
import { useTheme } from "@/theme/theme";
import { Button, Notice, Screen, T } from "@/ui/primitives";
import { ToolRow } from "@/ui/ToolRow";

export default function Saved() {
  const c = useTheme();
  const { favorites, recent } = usePrefs();
  const favTools = favorites.map(getTool).filter((t) => !!t);
  const recentTools = recent.map(getTool).filter((t) => !!t);
  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <Screen>
        <T variant="display">Saved</T>
        <View style={{ gap: 8 }}>
          <T variant="label">Favourites</T>
          {favTools.length ? favTools.map((t) => <ToolRow key={t.id} tool={t} />) : <Notice>Tap the star on any tool to keep it here.</Notice>}
        </View>
        <View style={{ gap: 8 }}>
          <T variant="label">Recently used</T>
          {recentTools.length ? recentTools.map((t) => <ToolRow key={t.id} tool={t} />) : <T variant="small">Tools you open show up here. This list stays on your phone.</T>}
          {recentTools.length ? <Button kind="secondary" small title="Clear recent tools" onPress={clearRecent} /> : null}
        </View>
      </Screen>
    </SafeAreaView>
  );
}
