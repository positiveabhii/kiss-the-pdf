import { Stack, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Component, createElement, useEffect, useMemo } from "react";
import { Pressable, View } from "react-native";
import { ExternalLink, Star } from "lucide-react-native";
import { getCategory, getTool, webUrl } from "@/registry/catalog";
import { markRecent, toggleFavorite, usePrefs } from "@/lib/prefs";
import { SCREENS } from "@/tools/screens";
import { useTheme } from "@/theme/theme";
import { Button, Notice, Screen, T } from "@/ui/primitives";
import { ToolIcon } from "@/ui/ToolRow";

class Boundary extends Component<{ children: React.ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return <Notice tone="error" title="This tool hit a problem">{this.state.error.message || "Unknown error."}</Notice>;
    }
    return this.props.children;
  }
}

export default function ToolScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useTheme();
  const tool = getTool(id);
  const { favorites } = usePrefs();
  const def = tool ? SCREENS[tool.id as keyof typeof SCREENS] : undefined;
  // def.load() returns a module's exported component (require is cached), so its identity is stable
  // across renders; createElement below mounts it without remounting on each render.
  const Body = useMemo(() => (def ? def.load() : null), [def]);
  const fav = !!tool && favorites.includes(tool.id);

  useEffect(() => {
    if (tool && def) markRecent(tool.id);
  }, [tool, def]);

  if (!tool) {
    return (
      <Screen>
        <Notice tone="error">This tool doesn't exist.</Notice>
      </Screen>
    );
  }

  const header = (
    <Stack.Screen
      options={{
        title: tool.name,
        headerRight: () => (
          <Pressable accessibilityRole="button" accessibilityLabel={fav ? "Remove from saved" : "Save to favourites"} hitSlop={10} onPress={() => toggleFavorite(tool.id)}>
            <Star size={22} color={fav ? c.accent : c.ink} fill={fav ? c.accent : "transparent"} />
          </Pressable>
        ),
      }}
    />
  );

  if (!Body) {
    const skipped = tool.status.kind === "skipped" ? tool.status.reason : null;
    return (
      <Screen>
        {header}
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <ToolIcon name={tool.icon} color={getCategory(tool.category)?.color ?? c.highlight} />
          <T variant="small" style={{ flex: 1 }}>{tool.description}</T>
        </View>
        {skipped ? (
          <Notice title="Not planned for the app">{skipped}</Notice>
        ) : (
          <Notice title="Not in the app yet">This tool isn't in the app yet. It works on the website in your phone's browser, with the same privacy: the file stays on your device.</Notice>
        )}
        <Button title="Open on kissthepdf.space" icon={ExternalLink} onPress={() => WebBrowser.openBrowserAsync(webUrl(tool.id))} />
      </Screen>
    );
  }

  if (def?.fullScreen) {
    return (
      <>
        {header}
        <Boundary>
          {createElement(Body)}
        </Boundary>
      </>
    );
  }

  return (
    <Screen>
      {header}
      <T variant="small">{tool.description}</T>
      <Boundary>
        {createElement(Body)}
      </Boundary>
    </Screen>
  );
}
