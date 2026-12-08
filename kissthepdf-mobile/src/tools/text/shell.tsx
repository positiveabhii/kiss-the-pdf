import * as Clipboard from "expo-clipboard";
import { useCallback, useState } from "react";
import { ScrollView, Text } from "react-native";
import { ClipboardPaste, Eraser, FileText, Undo2 } from "lucide-react-native";
import { CopyButton, ShareTextButton } from "@/kit/results";
import { useTheme } from "@/theme/theme";
import { FONT } from "@/theme/tokens";
import { Button, Card, chunky, Row, T, TextField } from "@/ui/primitives";

/**
 * Mobile take on the website's text-tool shell (kissthepdf-web/src/features/tools/text/shell.tsx):
 * an input box with Paste / Sample / Clear / Undo and an output box with Copy / Share / Use as input.
 */

export function useUndoableText(initial = "") {
  const [state, setState] = useState<{ text: string; previous: string | null }>({ text: initial, previous: null });
  const replace = useCallback((next: string) => setState((s) => ({ text: next, previous: s.text })), []);
  const undo = useCallback(() => setState((s) => (s.previous === null ? s : { text: s.previous, previous: null })), []);
  const set = useCallback((next: string) => setState({ text: next, previous: null }), []);
  return { text: state.text, set, replace, undo, canUndo: state.previous !== null };
}

export type UndoableText = ReturnType<typeof useUndoableText>;

export function InputPanel({
  title = "Text",
  input,
  sample,
  placeholder = "Paste or type your text here…",
  mono,
  maxLength,
}: {
  title?: string;
  input: UndoableText;
  sample?: string;
  placeholder?: string;
  mono?: boolean;
  maxLength?: number;
}) {
  return (
    <Card>
      <Row style={{ justifyContent: "space-between" }}>
        <T variant="label">{title}</T>
        <T variant="small">{input.text.length.toLocaleString()} chars</T>
      </Row>
      <TextField value={input.text} onChangeText={input.set} multiline placeholder={placeholder} mono={mono} maxLength={maxLength} autoCapitalize="none" scrollEnabled style={{ maxHeight: 260 }} />
      <Row wrap>
        <Button
          small
          kind="secondary"
          icon={ClipboardPaste}
          title="Paste"
          onPress={async () => {
            const t = await Clipboard.getStringAsync();
            if (t) input.replace(t);
          }}
        />
        {sample ? <Button small kind="secondary" icon={FileText} title="Sample" onPress={() => input.replace(sample)} /> : null}
        {input.canUndo ? <Button small kind="secondary" icon={Undo2} title="Undo" onPress={input.undo} /> : null}
        {input.text ? <Button small kind="ghost" icon={Eraser} title="Clear" onPress={() => input.replace("")} /> : null}
      </Row>
    </Card>
  );
}

export function OutputPanel({
  title = "Result",
  value,
  fileName,
  onUseAsInput,
  mono,
  big,
  placeholder = "The result appears here.",
}: {
  title?: string;
  value: string;
  fileName?: string;
  onUseAsInput?: () => void;
  mono?: boolean;
  big?: boolean;
  placeholder?: string;
}) {
  const c = useTheme();
  return (
    <Card>
      <T variant="label">{title}</T>
      <ScrollView nestedScrollEnabled style={[chunky(c, "sm"), { backgroundColor: c.surface, minHeight: 80, maxHeight: 320, boxShadow: "none" }]} contentContainerStyle={{ padding: 12 }}>
        <Text
          selectable
          style={{ fontFamily: mono ? "Menlo" : FONT.body, fontSize: big ? 20 : mono ? 13 : 15, color: value ? c.ink : c.inkMuted }}
        >
          {value || placeholder}
        </Text>
      </ScrollView>
      <Row wrap>
        <CopyButton text={value} />
        {fileName ? <ShareTextButton text={value} fileName={fileName} /> : null}
        {onUseAsInput ? <Button small kind="ghost" title="Use as input" disabled={!value} onPress={onUseAsInput} /> : null}
      </Row>
    </Card>
  );
}

/** A short grey line under a tool (the website's StatusLine). */
export function StatusLine({ children }: { children: React.ReactNode }) {
  return <T variant="small">{children}</T>;
}
