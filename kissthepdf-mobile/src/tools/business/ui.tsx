import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { ChevronDown, ChevronRight, ImagePlus } from "lucide-react-native";
import { errorMessage, pickImages } from "@/lib/files";
import { useTheme } from "@/theme/theme";
import { Button, Card, Row, T, TextField } from "@/ui/primitives";

/* ------------------------------------------------------------ sections */

/** A collapsible card, the phone version of the website's builder sections. */
export function Section({ title, open, onToggle, children, aside }: { title: string; open: boolean; onToggle: () => void; children: React.ReactNode; aside?: React.ReactNode }) {
  const c = useTheme();
  const Icon = open ? ChevronDown : ChevronRight;
  return (
    <Card>
      <Row>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={onToggle} style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 2 }}>
          <Icon size={18} color={c.ink} />
          <T variant="label" style={{ color: c.ink, flexShrink: 1 }}>
            {title}
          </T>
        </Pressable>
        {aside}
      </Row>
      {open ? <View style={{ gap: 12 }}>{children}</View> : null}
    </Card>
  );
}

export function useSections(initial: Record<string, boolean>) {
  const [open, setOpen] = useState(initial);
  return { open: (k: string) => !!open[k], toggle: (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] })) };
}

/** Two fields side by side. */
export function Pair({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: "row", gap: 10 }}>{children}</View>;
}
export function Half({ children }: { children: React.ReactNode }) {
  return <View style={{ flex: 1, minWidth: 0 }}>{children}</View>;
}

/* ------------------------------------------------------------- inputs */

const ISO = /^\d{4}-\d{2}-\d{2}$/;
export const isIsoDate = (s: string) => ISO.test(s) && !Number.isNaN(new Date(`${s}T00:00:00`).getTime());

/** Date as YYYY-MM-DD text (what the documents store), with a check. */
export function DateInput({ value, onChange, allowEmpty }: { value: string; onChange: (v: string) => void; allowEmpty?: boolean }) {
  const c = useTheme();
  const bad = value !== "" ? !isIsoDate(value) : !allowEmpty;
  return (
    <View style={{ gap: 4 }}>
      <TextField value={value} onChangeText={onChange} placeholder="YYYY-MM-DD" keyboardType="numbers-and-punctuation" autoCorrect={false} mono />
      {bad ? <T variant="small" style={{ color: c.danger }}>Use the form 2026-12-31.</T> : null}
    </View>
  );
}

/** Month as YYYY-MM (or a year) for resume dates. */
export function MonthInput({ value, onChange, placeholder = "YYYY-MM" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <TextField value={value} onChangeText={onChange} placeholder={placeholder} keyboardType="numbers-and-punctuation" autoCorrect={false} mono />;
}

/** Picks a photo and returns it as a PNG or JPEG data URL (what the PDF renderers embed). */
export async function pickImageDataUrl(opts: { maxSide: number; png: boolean }): Promise<string | null> {
  const [file] = await pickImages({ multiple: false });
  if (!file) return null;
  const ctx = ImageManipulator.manipulate(file.uri);
  const probe = await ctx.renderAsync();
  const { width, height } = probe;
  probe.release();
  if (Math.max(width, height) > opts.maxSide) ctx.resize(width >= height ? { width: opts.maxSide } : { height: opts.maxSide });
  const ref = await ctx.renderAsync();
  try {
    const saved = await ref.saveAsync({ format: opts.png ? SaveFormat.PNG : SaveFormat.JPEG, compress: 0.9, base64: true });
    if (!saved.base64) throw new Error("Couldn't read that image.");
    return `data:image/${opts.png ? "png" : "jpeg"};base64,${saved.base64}`;
  } finally {
    ref.release();
    ctx.release();
  }
}

export function ImagePick({ label, value, onChange, onError, png = true, maxSide = 800 }: { label: string; value: string; onChange: (v: string) => void; onError: (m: string) => void; png?: boolean; maxSide?: number }) {
  const c = useTheme();
  return (
    <Row>
      <View style={{ width: 88, height: 52, borderWidth: 2, borderColor: c.border, borderRadius: 8, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        {value ? <Image source={{ uri: value }} style={{ width: "100%", height: "100%" }} contentFit="contain" accessibilityLabel={`${label} preview`} /> : <ImagePlus size={18} color={c.inkMuted} />}
      </View>
      <Button
        small
        kind="secondary"
        title={value ? `Change ${label.toLowerCase()}` : `Add ${label.toLowerCase()}`}
        onPress={async () => {
          try {
            const url = await pickImageDataUrl({ maxSide, png });
            if (url) onChange(url);
          } catch (e) {
            onError(errorMessage(e));
          }
        }}
      />
      {value ? <Button small kind="ghost" title="Remove" onPress={() => onChange("")} /> : null}
    </Row>
  );
}

export function AccentPicker({ colors, value, onChange }: { colors: readonly string[]; value: string; onChange: (v: string) => void }) {
  const c = useTheme();
  return (
    <Row wrap gap={10}>
      {colors.map((col) => (
        <Pressable
          key={col}
          accessibilityRole="button"
          accessibilityLabel={`Accent colour ${col}`}
          accessibilityState={{ selected: value === col }}
          onPress={() => onChange(col)}
          style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: col, borderWidth: value === col ? 3 : 2, borderColor: value === col ? c.highlight : c.border }}
        />
      ))}
    </Row>
  );
}

/* -------------------------------------------------------------- storage */

/** JSON in AsyncStorage (this device only). Failures just mean nothing is remembered. */
export const store = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },
  async set(key: string, value: unknown): Promise<boolean> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      /* nothing to do */
    }
  },
};

/** Saves `value` under `key` half a second after it stops changing. */
export function useAutosave(key: string, value: unknown, enabled: boolean) {
  const first = useRef(true);
  useEffect(() => {
    if (!enabled) return;
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => void store.set(key, value), 500);
    return () => clearTimeout(t);
  }, [key, value, enabled]);
}

/** A short message that clears itself. */
export function useStatus() {
  const [msg, setMsg] = useState("");
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  return {
    msg,
    say: (m: string) => {
      setMsg(m);
      clearTimeout(t.current);
      t.current = setTimeout(() => setMsg(""), 3500);
    },
  };
}
