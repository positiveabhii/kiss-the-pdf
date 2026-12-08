import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Check, ChevronDown, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from "lucide-react-native";
import { useTheme } from "@/theme/theme";
import { FONT, RADIUS, SPACE, type Palette } from "@/theme/tokens";

/* ------------------------------------------------------------------ text */

type Variant = "display" | "title" | "heading" | "body" | "bodyBold" | "small" | "label" | "mono";

const VARIANT: Record<Variant, TextStyle> = {
  display: { fontFamily: FONT.display, fontSize: 30, lineHeight: 34, letterSpacing: -0.5 },
  title: { fontFamily: FONT.display, fontSize: 22, lineHeight: 27 },
  heading: { fontFamily: FONT.displayBold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: FONT.body, fontSize: 15, lineHeight: 21 },
  bodyBold: { fontFamily: FONT.bodyBold, fontSize: 15, lineHeight: 21 },
  small: { fontFamily: FONT.body, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: FONT.bodyExtra, fontSize: 11, lineHeight: 14, letterSpacing: 1, textTransform: "uppercase" },
  mono: { fontFamily: "Menlo", fontSize: 13, lineHeight: 18 },
};

export function T({ variant = "body", color, style, ...rest }: TextProps & { variant?: Variant; color?: string }) {
  const c = useTheme();
  const tone = color ?? (variant === "small" || variant === "label" ? c.inkSoft : c.ink);
  return <Text {...rest} style={[VARIANT[variant], { color: tone }, style]} />;
}

/* --------------------------------------------------------------- surfaces */

export function chunky(c: Palette, size: "sm" | "md" = "md"): ViewStyle {
  const o = size === "sm" ? 2 : 4;
  return {
    borderWidth: 2,
    borderColor: c.border,
    borderRadius: RADIUS.md,
    boxShadow: `${o}px ${o}px 0px 0px ${c.shadow}`,
  };
}

export function Card({ children, style, tint }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; tint?: string }) {
  const c = useTheme();
  return <View style={[chunky(c, "sm"), { backgroundColor: tint ?? c.surface, padding: SPACE.lg, gap: SPACE.md }, style]}>{children}</View>;
}

export function Screen({ children, scroll = true, padded = true }: { children: React.ReactNode; scroll?: boolean; padded?: boolean }) {
  const c = useTheme();
  const inner = { padding: padded ? SPACE.lg : 0, gap: SPACE.lg, paddingBottom: 48 };
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: c.bg }, inner]}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={inner} keyboardShouldPersistTaps="handled" contentInsetAdjustmentBehavior="automatic">
      {children}
    </ScrollView>
  );
}

/* ---------------------------------------------------------------- buttons */

type ButtonKind = "primary" | "secondary" | "ghost" | "danger";

export function Button({
  title,
  onPress,
  kind = "primary",
  icon: Icon,
  disabled,
  busy,
  style,
  small,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  kind?: ButtonKind;
  icon?: LucideIcon;
  disabled?: boolean;
  busy?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
  accessibilityLabel?: string;
}) {
  const c = useTheme();
  const bg = kind === "primary" ? c.accent : kind === "danger" ? c.danger : kind === "ghost" ? "transparent" : c.surface;
  const fg = kind === "primary" || kind === "danger" ? c.onAccent : c.ink;
  const off = disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        kind === "ghost" ? { borderRadius: RADIUS.md } : chunky(c, "sm"),
        {
          backgroundColor: bg,
          paddingVertical: small ? 8 : 13,
          paddingHorizontal: small ? 12 : 18,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: off ? 0.5 : 1,
          transform: pressed && kind !== "ghost" ? [{ translateX: 2 }, { translateY: 2 }] : [],
        },
        pressed && kind !== "ghost" ? { boxShadow: "none" } : null,
        style,
      ]}
    >
      {busy ? <ActivityIndicator color={fg} /> : Icon ? <Icon size={small ? 16 : 18} color={fg} strokeWidth={2.4} /> : null}
      <Text style={{ fontFamily: FONT.bodyExtra, fontSize: small ? 13 : 15, color: fg }}>{title}</Text>
    </Pressable>
  );
}

export function IconButton({ icon: Icon, onPress, label, color, size = 20 }: { icon: LucideIcon; onPress: () => void; label: string; color?: string; size?: number }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} hitSlop={10} onPress={onPress} style={({ pressed }) => ({ padding: 6, opacity: pressed ? 0.5 : 1 })}>
      <Icon size={size} color={color ?? c.ink} strokeWidth={2.2} />
    </Pressable>
  );
}

/* ----------------------------------------------------------------- notice */

export type NoticeTone = "info" | "success" | "warning" | "error";

export function Notice({ tone = "info", children, title }: { tone?: NoticeTone; children: React.ReactNode; title?: string }) {
  const c = useTheme();
  const map = {
    info: { bg: c.accentSoft, fg: c.ink, icon: Info },
    success: { bg: c.successSoft, fg: c.ink, icon: CircleCheck },
    warning: { bg: c.warnSoft, fg: c.ink, icon: TriangleAlert },
    error: { bg: c.dangerSoft, fg: c.ink, icon: TriangleAlert },
  }[tone];
  const Icon = map.icon;
  return (
    <View accessibilityRole={tone === "error" ? "alert" : undefined} style={{ flexDirection: "row", gap: 10, padding: 12, borderRadius: RADIUS.md, borderWidth: 2, borderColor: c.border, backgroundColor: map.bg }}>
      <Icon size={18} color={tone === "error" ? c.danger : c.ink} style={{ marginTop: 1 }} />
      <View style={{ flex: 1, gap: 2 }}>
        {title ? <T variant="bodyBold">{title}</T> : null}
        {typeof children === "string" ? <T variant="small" color={map.fg}>{children}</T> : children}
      </View>
    </View>
  );
}

/* ----------------------------------------------------------------- fields */

export function Field({ label, hint, children }: { label: string; hint?: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <T variant="label">{label}</T>
      {children}
      {hint ? <T variant="small">{hint}</T> : null}
    </View>
  );
}

export function inputStyle(c: Palette, multiline = false): TextStyle {
  return {
    borderWidth: 2,
    borderColor: c.border,
    borderRadius: RADIUS.sm,
    backgroundColor: c.surface,
    color: c.ink,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONT.body,
    fontSize: 15,
    minHeight: multiline ? 120 : undefined,
    textAlignVertical: multiline ? "top" : "center",
  };
}

export function TextField({ mono, style, ...props }: TextInputProps & { mono?: boolean }) {
  const c = useTheme();
  return (
    <RNTextInput
      placeholderTextColor={c.inkMuted}
      autoCorrect={false}
      {...props}
      style={[inputStyle(c, !!props.multiline), mono ? { fontFamily: "Menlo", fontSize: 13 } : null, style]}
    />
  );
}

/** A number box that keeps what the person typed (so "1." or "" don't jump) and reports NaN when empty. */
export function NumberField({
  value,
  onChange,
  suffix,
  prefix,
  placeholder,
  integer,
}: {
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  prefix?: string;
  placeholder?: string;
  integer?: boolean;
}) {
  const c = useTheme();
  const [text, setText] = useState(Number.isFinite(value) ? String(value) : "");
  const shown = Number(text) === value || (text.trim() === "" && !Number.isFinite(value)) ? text : Number.isFinite(value) ? String(value) : "";
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      {prefix ? <T variant="bodyBold">{prefix}</T> : null}
      <RNTextInput
        value={shown}
        placeholder={placeholder}
        placeholderTextColor={c.inkMuted}
        keyboardType={integer ? "number-pad" : "decimal-pad"}
        onChangeText={(t) => {
          const clean = t.replace(",", ".");
          setText(clean);
          onChange(clean.trim() === "" ? NaN : Number(clean));
        }}
        style={[inputStyle(c), { flex: 1 }]}
      />
      {suffix ? <T variant="small">{suffix}</T> : null}
    </View>
  );
}

export function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; id?: string }) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      style={{ flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 4 }}
    >
      <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: c.border, backgroundColor: checked ? c.accent : c.surface, alignItems: "center", justifyContent: "center" }}>
        {checked ? <Check size={16} color={c.onAccent} strokeWidth={3} /> : null}
      </View>
      <View style={{ flex: 1 }}>
        <T>{label}</T>
        {hint ? <T variant="small">{hint}</T> : null}
      </View>
    </Pressable>
  );
}

/** Dropdown: a button that opens a sheet with the options. */
export function Select<V extends string>({ value, onChange, options, title }: { value: V; onChange: (v: V) => void; options: { value: V; label: string }[]; title?: string; id?: string }) {
  const c = useTheme();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value);
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`${title ?? "Choose"}: ${current?.label ?? ""}`} onPress={() => setOpen(true)} style={[inputStyle(c), { flexDirection: "row", alignItems: "center", justifyContent: "space-between" }]}>
        <T style={{ flex: 1 }} numberOfLines={1}>
          {current?.label ?? "Choose…"}
        </T>
        <ChevronDown size={18} color={c.ink} />
      </Pressable>
      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: SPACE.lg }}>
            <T variant="title">{title ?? "Choose"}</T>
            <IconButton icon={X} label="Close" onPress={() => setOpen(false)} />
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: SPACE.lg, paddingBottom: 40, gap: 8 }}>
            {options.map((o) => {
              const on = o.value === value;
              return (
                <Pressable
                  key={o.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 14, borderRadius: RADIUS.md, borderWidth: 2, borderColor: on ? c.border : c.borderSubtle, backgroundColor: on ? c.accentSoft : c.surface }}
                >
                  <T style={{ flex: 1 }}>{o.label}</T>
                  {on ? <Check size={18} color={c.accent} /> : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

export function Segmented<V extends string | number>({ value, onChange, options, label }: { value: V; onChange: (v: V) => void; options: { value: V; label: string }[]; label?: string }) {
  const c = useTheme();
  return (
    <View style={{ gap: 6 }}>
      {label ? <T variant="label">{label}</T> : null}
      <View style={[chunky(c, "sm"), { flexDirection: "row", flexWrap: "wrap", gap: 4, padding: 4, backgroundColor: c.surface, alignSelf: "flex-start" }]}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable
              key={String(o.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => onChange(o.value)}
              style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, backgroundColor: on ? c.ink : "transparent" }}
            >
              <Text style={{ fontFamily: FONT.bodyBold, fontSize: 13, color: on ? c.bg : c.ink }}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Integer stepper (stands in for the web's range slider). */
export function Stepper({ value, onChange, min = 0, max = 100, step = 1, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label?: string }) {
  const c = useTheme();
  const clamp = (v: number) => Math.max(min, Math.min(max, v));
  const btn = (txt: string, d: number) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`${d > 0 ? "Increase" : "Decrease"} ${label ?? ""}`} onPress={() => onChange(clamp(value + d))} style={[chunky(c, "sm"), { width: 40, height: 40, alignItems: "center", justifyContent: "center", backgroundColor: c.surface }]}>
      <Text style={{ fontFamily: FONT.bodyExtra, fontSize: 18, color: c.ink }}>{txt}</Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
      {btn("−", -step)}
      <View style={{ minWidth: 70 }}>
        <NumberField value={value} integer onChange={(v) => Number.isFinite(v) && onChange(clamp(Math.round(v)))} />
      </View>
      {btn("+", step)}
    </View>
  );
}

export function Chip({ label, active, onPress, color }: { label: string; active?: boolean; onPress: () => void; color?: string }) {
  const c = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 2, borderColor: c.border, backgroundColor: active ? (color ?? c.highlight) : c.surface }}
    >
      <Text style={{ fontFamily: FONT.bodyBold, fontSize: 13, color: active ? c.onPastel : c.ink }}>{label}</Text>
    </Pressable>
  );
}

export function Divider() {
  const c = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth * 2, backgroundColor: c.borderSubtle }} />;
}

export function Row({ children, gap = 8, wrap, style }: { children: React.ReactNode; gap?: number; wrap?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: "row", alignItems: "center", gap, flexWrap: wrap ? "wrap" : "nowrap" }, style]}>{children}</View>;
}
