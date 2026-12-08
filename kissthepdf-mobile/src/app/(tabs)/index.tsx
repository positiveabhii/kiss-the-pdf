import { Link, Stack } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronRight, Lock, Search, X } from "lucide-react-native";
import { CATEGORIES, getTool, isPorted, searchTools, TOOLS, toolsIn } from "@/registry/catalog";
import { usePrefs } from "@/lib/prefs";
import { useTheme } from "@/theme/theme";
import { FONT } from "@/theme/tokens";
import { ICONS } from "@/ui/icon-map";
import { chunky, Screen, T, TextField } from "@/ui/primitives";
import { ToolRow } from "@/ui/ToolRow";

/** The jobs people most often open the app for. */
const ESSENTIALS = ["scan-document", "merge-pdf", "compress-pdf", "compress-image", "images-to-pdf", "draw-signature", "invoice-generator", "qr-code-scanner"];

export default function Home() {
  const c = useTheme();
  const [q, setQ] = useState("");
  const { recent } = usePrefs();
  const results = useMemo(() => searchTools(q), [q]);
  const portedCount = TOOLS.filter(isPorted).length;

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: c.bg }}>
      <Stack.Screen options={{ headerShown: false }} />
      <Screen>
        <View style={{ gap: 4 }}>
          <Text style={{ fontFamily: FONT.display, fontSize: 32, color: c.ink }}>KissThePDF</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Lock size={14} color={c.inkSoft} />
            <T variant="small">Files never leave your phone. No account, no ads, free.</T>
          </View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View style={{ flex: 1 }}>
            <TextField
              value={q}
              onChangeText={setQ}
              placeholder={`Search ${portedCount} tools…`}
              returnKeyType="search"
              accessibilityLabel="Search tools"
              clearButtonMode="while-editing"
            />
          </View>
          {q ? (
            <Pressable accessibilityLabel="Clear search" onPress={() => setQ("")} hitSlop={10}>
              <X size={22} color={c.ink} />
            </Pressable>
          ) : (
            <Search size={22} color={c.inkMuted} />
          )}
        </View>

        {q ? (
          <View style={{ gap: 8 }}>
            <T variant="label">{results.length ? `${results.length} matching tools` : "No tools match"}</T>
            {results.slice(0, 60).map((t) => (
              <ToolRow key={t.id} tool={t} />
            ))}
          </View>
        ) : (
          <>
            {recent.length > 0 ? (
              <View style={{ gap: 8 }}>
                <T variant="label">Recently used</T>
                {recent
                  .slice(0, 4)
                  .map((id) => getTool(id))
                  .filter((t) => !!t)
                  .map((t) => (
                    <ToolRow key={t.id} tool={t} />
                  ))}
              </View>
            ) : null}

            <View style={{ gap: 8 }}>
              <T variant="label">Essentials</T>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {ESSENTIALS.map((id) => getTool(id))
                  .filter((t) => !!t)
                  .map((t) => {
                    const Icon = ICONS[t.icon] ?? ICONS.FileText;
                    const color = CATEGORIES.find((k) => k.id === t.category)?.color ?? c.highlight;
                    return (
                      <Link key={t.id} href={{ pathname: "/tool/[id]", params: { id: t.id } }} asChild>
                        <Pressable accessibilityRole="button" accessibilityLabel={t.name} style={[chunky(c, "sm"), { width: "47%", flexGrow: 1, backgroundColor: color, padding: 12, gap: 8 }]}>
                          <Icon size={24} color={c.onPastel} strokeWidth={2.2} />
                          <Text style={{ fontFamily: FONT.bodyExtra, fontSize: 14, color: c.onPastel }} numberOfLines={2}>
                            {t.name}
                          </Text>
                        </Pressable>
                      </Link>
                    );
                  })}
              </View>
            </View>

            <View style={{ gap: 8 }}>
              <T variant="label">All categories</T>
              {CATEGORIES.map((cat) => {
                const all = toolsIn(cat.id);
                const inApp = all.filter(isPorted).length;
                const Icon = ICONS[cat.icon] ?? ICONS.FileText;
                return (
                  <Link key={cat.id} href={{ pathname: "/category/[id]", params: { id: cat.id } }} asChild>
                    <Pressable accessibilityRole="button" accessibilityLabel={`${cat.heading}, ${inApp} tools in the app`} style={({ pressed }) => [chunky(c, "sm"), { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, backgroundColor: pressed ? c.bgAlt : c.surface }]}>
                      <View style={{ width: 44, height: 44, borderRadius: 10, borderWidth: 2, borderColor: c.border, backgroundColor: cat.color, alignItems: "center", justifyContent: "center" }}>
                        <Icon size={22} color={c.onPastel} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <T variant="heading">{cat.heading}</T>
                        <T variant="small" numberOfLines={2}>
                          {inApp} in the app · {all.length} on the website
                        </T>
                      </View>
                      <ChevronRight size={18} color={c.inkMuted} />
                    </Pressable>
                  </Link>
                );
              })}
            </View>
          </>
        )}
      </Screen>
    </SafeAreaView>
  );
}
