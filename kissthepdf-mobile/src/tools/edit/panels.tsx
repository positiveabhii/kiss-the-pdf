import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Check, Trash2, X } from "lucide-react-native";
import { DATE_FORMATS, validFieldName } from "@web/features/tools/forms/ops/add-fields";
import { useTheme } from "@/theme/theme";
import { SPACE } from "@/theme/tokens";
import { Button, Field, IconButton, Notice, Row, Segmented, Select, Stepper, T, TextField, Toggle } from "@/ui/primitives";
import { FIELD_LABEL, type FieldObj, type NoteObj, type TextObj } from "./model";
import { FAMILY_LABEL } from "./text";

export const COLORS = [
  { value: "#111111", label: "Black" },
  { value: "#1d4ed8", label: "Blue" },
  { value: "#d92d20", label: "Red" },
  { value: "#0f7a4a", label: "Green" },
  { value: "#7c3aed", label: "Purple" },
  { value: "#f79009", label: "Orange" },
  { value: "#ffffff", label: "White" },
];
export const HIGHLIGHTS = [
  { value: "#ffd400", label: "Yellow" },
  { value: "#7ee787", label: "Green" },
  { value: "#7cc4ff", label: "Blue" },
  { value: "#ff9cce", label: "Pink" },
  { value: "#ffad6b", label: "Orange" },
];

export function Swatches({ value, onChange, options = COLORS, label = "Colour" }: { value: string; onChange: (v: string) => void; options?: { value: string; label: string }[]; label?: string }) {
  const c = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
      {options.map((o) => {
        const on = o.value.toLowerCase() === value.toLowerCase();
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityLabel={`${label}: ${o.label}`}
            accessibilityState={{ selected: on }}
            hitSlop={4}
            onPress={() => onChange(o.value)}
            style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: o.value, borderWidth: on ? 3 : 2, borderColor: on ? c.accent : c.border, alignItems: "center", justifyContent: "center" }}
          >
            {on ? <Check size={14} color={o.value === "#ffffff" || o.value === "#ffd400" ? "#111" : "#fff"} strokeWidth={3} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export function Sheet({ visible, title, onClose, children, onDelete, doneLabel = "Done", onDone, doneDisabled }: { visible: boolean; title: string; onClose: () => void; children: React.ReactNode; onDelete?: () => void; doneLabel?: string; onDone: () => void; doneDisabled?: boolean }) {
  const c = useTheme();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: SPACE.lg }}>
            <T variant="title">{title}</T>
            <IconButton icon={X} label="Close" onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: SPACE.lg, paddingBottom: 24, gap: SPACE.md }} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
          <Row style={{ padding: SPACE.lg, gap: 10 }}>
            {onDelete ? <Button kind="danger" icon={Trash2} title="Delete" onPress={onDelete} /> : null}
            <Button title={doneLabel} onPress={onDone} disabled={doneDisabled} style={{ flex: 1 }} />
          </Row>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

export function TextSheet({ draft, onChange, onDone, onClose, onDelete, notice }: { draft: TextObj; onChange: (t: TextObj) => void; onDone: () => void; onClose: () => void; onDelete?: () => void; notice?: string | null }) {
  return (
    <Sheet visible title="Text" onClose={onClose} onDone={onDone} onDelete={onDelete}>
      <TextField value={draft.text} onChangeText={(text) => onChange({ ...draft, text })} multiline autoFocus placeholder="Type here" autoCorrect accessibilityLabel="Text to add" />
      {notice ? <Notice tone="warning">{notice}</Notice> : null}
      <Segmented label="Font" value={draft.family} onChange={(family) => onChange({ ...draft, family })} options={(["sans", "serif", "mono"] as const).map((f) => ({ value: f, label: FAMILY_LABEL[f] }))} />
      <Field label="Size (points)">
        <Stepper label="size" value={draft.size} min={4} max={144} onChange={(size) => onChange({ ...draft, size })} />
      </Field>
      <Row wrap gap={16}>
        <Toggle label="Bold" checked={draft.bold} onChange={(bold) => onChange({ ...draft, bold })} />
        <Toggle label="Italic" checked={draft.italic} onChange={(italic) => onChange({ ...draft, italic })} />
      </Row>
      <Segmented label="Align" value={draft.align} onChange={(align) => onChange({ ...draft, align })} options={[{ value: "left", label: "Left" }, { value: "center", label: "Centre" }, { value: "right", label: "Right" }]} />
      <Field label="Colour">
        <Swatches value={draft.color} onChange={(color) => onChange({ ...draft, color })} />
      </Field>
      <T variant="small">Written with fonts bundled in the app (Noto Sans, Source Serif, Source Code Pro): Latin, Greek and Cyrillic letters, numbers and symbols such as ₹. Scripts with joined letters (Hindi, Arabic and others) aren't supported in added text yet. Italic is a slanted version of the upright font.</T>
    </Sheet>
  );
}

export function NoteSheet({ draft, onChange, onDone, onClose, onDelete }: { draft: NoteObj; onChange: (n: NoteObj) => void; onDone: () => void; onClose: () => void; onDelete?: () => void }) {
  const label = draft.kind === "sticky" ? "Sticky note" : "Comment";
  return (
    <Sheet visible title={label} onClose={onClose} onDone={onDone} onDelete={onDelete} doneDisabled={!draft.contents.trim()}>
      <TextField value={draft.contents} onChangeText={(contents) => onChange({ ...draft, contents })} multiline autoFocus autoCorrect placeholder={`Write your ${label.toLowerCase()}`} accessibilityLabel={label} />
      <Field label="Your name (shown as the author)">
        <TextField value={draft.author} onChangeText={(author) => onChange({ ...draft, author })} placeholder="Optional" />
      </Field>
      <Field label="Colour">
        <Swatches value={draft.color} onChange={(color) => onChange({ ...draft, color })} options={HIGHLIGHTS} />
      </Field>
      <T variant="small">It's saved as a real PDF note: Acrobat, Preview, Chrome and most phone viewers show an icon you tap to read it. Some simple viewers don't show notes at all.</T>
    </Sheet>
  );
}

export function FieldSheet({ draft, onChange, onDone, onClose, onDelete, takenNames }: { draft: FieldObj; onChange: (f: FieldObj) => void; onDone: () => void; onClose: () => void; onDelete?: () => void; takenNames: string[] }) {
  const s = draft.spec;
  const set = (patch: Partial<FieldObj["spec"]>) => onChange({ ...draft, spec: { ...s, ...patch } });
  const nameKey = s.type === "radio" ? s.groupName : s.name;
  const problem = !validFieldName(nameKey)
    ? "Names can't contain dots or start/end with a space."
    : s.type !== "radio" && takenNames.includes(nameKey)
      ? `Another field is already named "${nameKey}".`
      : s.type === "dropdown" && !s.options.some((o) => o.trim())
        ? "Add at least one option."
        : s.type === "radio" && !s.optionValue.trim()
          ? "Give this button a value."
          : null;
  return (
    <Sheet visible title={`${FIELD_LABEL[s.type]} field`} onClose={onClose} onDone={onDone} onDelete={onDelete} doneDisabled={!!problem}>
      {s.type === "radio" ? (
        <>
          <Field label="Group name" hint="Buttons with the same group name are one question: only one can be chosen.">
            <TextField value={s.groupName} onChangeText={(groupName) => set({ groupName, name: groupName })} />
          </Field>
          <Field label="This button's value">
            <TextField value={s.optionValue} onChangeText={(optionValue) => set({ optionValue })} />
          </Field>
          <Toggle label="Selected at the start" checked={s.checked} onChange={(checked) => set({ checked })} />
        </>
      ) : (
        <Field label="Field name" hint="Shown to people filling the form and in exported form data.">
          <TextField value={s.name} onChangeText={(name) => set({ name })} />
        </Field>
      )}
      {s.type === "text" ? (
        <>
          <Field label="Starting text (optional)">
            <TextField value={s.defaultValue} onChangeText={(defaultValue) => set({ defaultValue })} />
          </Field>
          <Toggle label="Several lines" checked={s.multiline} onChange={(multiline) => set({ multiline })} />
        </>
      ) : null}
      {s.type === "date" ? (
        <Field label="Date format">
          <Select title="Date format" value={s.dateFormat} onChange={(dateFormat) => set({ dateFormat })} options={DATE_FORMATS.map((f) => ({ value: f, label: f }))} />
        </Field>
      ) : null}
      {s.type === "checkbox" ? <Toggle label="Ticked at the start" checked={s.checked} onChange={(checked) => set({ checked })} /> : null}
      {s.type === "dropdown" ? (
        <Field label="Options (one per line)">
          <TextField multiline value={s.options.join("\n")} onChangeText={(t) => set({ options: t.split("\n") })} />
        </Field>
      ) : null}
      <Toggle label="Required" checked={s.required} onChange={(required) => set({ required })} />
      {problem ? <Notice tone="warning">{problem}</Notice> : null}
      {s.type === "signature" ? <T variant="small">An empty signature box that Acrobat and other full PDF apps let people sign in. It isn't a signature by itself.</T> : null}
      <T variant="small">Default values and options use the standard PDF font, so keep them to Latin letters.</T>
    </Sheet>
  );
}
