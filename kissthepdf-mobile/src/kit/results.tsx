import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Check, Copy, Share2 } from "lucide-react-native";
import { shareFile, writeResult } from "@/lib/files";
import { useTheme } from "@/theme/theme";
import { FONT, PASTEL, toneColor } from "@/theme/tokens";
import { Button, Card, chunky, T } from "@/ui/primitives";

/** Mobile versions of the website's result widgets (kissthepdf-web/src/features/tools/kit/ui.tsx). */

export async function copyText(text: string) {
  await Clipboard.setStringAsync(text);
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

export function CopyButton({ text, label = "Copy", small = true }: { text: string; label?: string; small?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      small={small}
      kind="secondary"
      icon={done ? Check : Copy}
      title={done ? "Copied" : label}
      disabled={!text}
      onPress={async () => {
        await copyText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    />
  );
}

export function ShareTextButton({ text, fileName, mime = "text/plain", label = "Share file" }: { text: string; fileName: string; mime?: string; label?: string }) {
  return (
    <Button
      small
      kind="secondary"
      icon={Share2}
      title={label}
      disabled={!text}
      onPress={async () => {
        const f = writeResult(fileName, text, mime);
        await shareFile(f);
      }}
    />
  );
}

export function ResultHero({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone?: string }) {
  const c = useTheme();
  return (
    <Pressable accessibilityHint="Long-press to copy" onLongPress={() => copyText(value)} style={[chunky(c), { backgroundColor: toneColor(tone, PASTEL.butter), padding: 16, gap: 4 }]}>
      <T variant="label" color={c.onPastel}>
        {label}
      </T>
      <Text selectable style={{ fontFamily: FONT.display, fontSize: 30, color: c.onPastel }} adjustsFontSizeToFit numberOfLines={2}>
        {value}
      </Text>
      {sub ? (
        <T variant="small" color={c.onPastel}>
          {sub}
        </T>
      ) : null}
    </Pressable>
  );
}

export function StatGrid({ items }: { items: { label: string; value: string; hint?: string }[] }) {
  const c = useTheme();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {items.map((it) => (
        <Pressable
          key={it.label}
          onLongPress={() => copyText(it.value)}
          accessibilityHint="Long-press to copy"
          style={{ flexGrow: 1, flexBasis: "45%", padding: 12, borderRadius: 12, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, gap: 2 }}
        >
          <T variant="label">{it.label}</T>
          <Text selectable style={{ fontFamily: FONT.bodyExtra, fontSize: 17, color: c.ink }}>
            {it.value}
          </Text>
          {it.hint ? <T variant="small">{it.hint}</T> : null}
        </Pressable>
      ))}
    </View>
  );
}

export function BreakdownBar({ parts }: { parts: { label: string; value: number; display?: string; tone?: string }[] }) {
  const c = useTheme();
  const total = parts.reduce((s, p) => s + Math.max(0, p.value), 0);
  if (!(total > 0)) return null;
  return (
    <Card>
      <View style={{ flexDirection: "row", height: 16, borderRadius: 8, overflow: "hidden", borderWidth: 2, borderColor: c.border }}>
        {parts.map((p) => (
          <View key={p.label} style={{ flex: Math.max(0, p.value) / total, backgroundColor: toneColor(p.tone) }} />
        ))}
      </View>
      <View style={{ gap: 4 }}>
        {parts.map((p) => (
          <View key={p.label} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={{ width: 12, height: 12, borderRadius: 3, borderWidth: 1.5, borderColor: c.border, backgroundColor: toneColor(p.tone) }} />
            <T variant="small" style={{ flex: 1 }}>
              {p.label}
            </T>
            <T variant="small">{p.display ?? `${Math.round((Math.max(0, p.value) / total) * 1000) / 10}%`}</T>
          </View>
        ))}
      </View>
    </Card>
  );
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function DataTable({ columns, rows, caption, csvName }: { columns: string[]; rows: (string | number)[][]; caption?: string; csvName?: string }) {
  const c = useTheme();
  const csv = [columns, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
  return (
    <Card style={{ padding: 12 }}>
      {caption ? <T variant="heading">{caption}</T> : null}
      <ScrollView horizontal>
        <View>
          <View style={{ flexDirection: "row", borderBottomWidth: 2, borderColor: c.border }}>
            {columns.map((h) => (
              <T key={h} variant="label" style={{ width: 120, paddingVertical: 6, paddingRight: 8 }}>
                {h}
              </T>
            ))}
          </View>
          {rows.slice(0, 400).map((r, i) => (
            <View key={i} style={{ flexDirection: "row", backgroundColor: i % 2 ? c.bgAlt : "transparent" }}>
              {r.map((cell, j) => (
                <T key={j} variant="small" selectable style={{ width: 120, paddingVertical: 6, paddingRight: 8, color: c.ink }}>
                  {String(cell)}
                </T>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      {rows.length > 400 ? <T variant="small">Showing the first 400 of {rows.length} rows; the CSV has them all.</T> : null}
      {csvName ? <ShareTextButton text={csv} fileName={csvName} mime="text/csv" label="Share as CSV" /> : null}
    </Card>
  );
}
