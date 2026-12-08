import { Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { getCategory, isPorted, toolsIn } from "@/registry/catalog";
import { Button, Notice, Screen, T } from "@/ui/primitives";
import { ToolRow } from "@/ui/ToolRow";

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const cat = getCategory(id);
  const [showAll, setShowAll] = useState(false);
  if (!cat) return <Screen><Notice tone="error">This category doesn't exist.</Notice></Screen>;
  const all = toolsIn(cat.id);
  const ported = all.filter(isPorted);
  const rest = all.filter((t) => !isPorted(t));
  return (
    <Screen>
      <Stack.Screen options={{ title: cat.heading }} />
      <T variant="small">{cat.blurb}</T>
      <View style={{ gap: 8 }}>
        {ported.length === 0 ? <Notice>None of these tools are in the app yet. They all work on the website, in any phone browser.</Notice> : null}
        {ported.map((t) => (
          <ToolRow key={t.id} tool={t} />
        ))}
      </View>
      {rest.length > 0 ? (
        <View style={{ gap: 8 }}>
          <Button kind="secondary" title={showAll ? "Hide tools that aren't in the app" : `Show ${rest.length} more on the website`} onPress={() => setShowAll((s) => !s)} />
          {showAll ? rest.map((t) => <ToolRow key={t.id} tool={t} />) : null}
        </View>
      ) : null}
    </Screen>
  );
}
