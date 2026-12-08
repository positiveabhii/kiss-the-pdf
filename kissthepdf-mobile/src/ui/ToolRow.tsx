import { Link } from "expo-router";
import { Pressable, View } from "react-native";
import { ChevronRight, Globe } from "lucide-react-native";
import { getCategory, isPorted, type Tool } from "@/registry/catalog";
import { useTheme } from "@/theme/theme";
import { ICONS } from "./icon-map";
import { T } from "./primitives";

export function ToolIcon({ name, color, size = 22, box = 42 }: { name: string; color: string; size?: number; box?: number }) {
  const c = useTheme();
  const Icon = ICONS[name] ?? ICONS.FileText;
  return (
    <View style={{ width: box, height: box, borderRadius: 10, borderWidth: 2, borderColor: c.border, backgroundColor: color, alignItems: "center", justifyContent: "center" }}>
      <Icon size={size} color={c.onPastel} strokeWidth={2.2} />
    </View>
  );
}

export function ToolRow({ tool }: { tool: Tool }) {
  const c = useTheme();
  const cat = getCategory(tool.category);
  const ported = isPorted(tool);
  return (
    <Link href={{ pathname: "/tool/[id]", params: { id: tool.id } }} asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${tool.name}. ${tool.description}${ported ? "" : " Not in the app yet."}`}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: 12,
          padding: 12,
          borderRadius: 14,
          borderWidth: 2,
          borderColor: ported ? c.border : c.borderSubtle,
          backgroundColor: pressed ? c.bgAlt : c.surface,
          opacity: ported ? 1 : 0.75,
        })}
      >
        <ToolIcon name={tool.icon} color={cat?.color ?? c.highlight} />
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="bodyBold" numberOfLines={1}>
            {tool.name}
          </T>
          <T variant="small" numberOfLines={2}>
            {ported ? tool.description : tool.status.kind === "skipped" ? "Not planned for the app (see why)" : "Not in the app yet. Use it on the website"}
          </T>
        </View>
        {ported ? <ChevronRight size={18} color={c.inkMuted} /> : <Globe size={16} color={c.inkMuted} />}
      </Pressable>
    </Link>
  );
}
