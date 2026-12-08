import { useDeferredValue, useMemo } from "react";
import { View } from "react-native";
import { ArrowLeftRight } from "lucide-react-native";
import { Button, Notice } from "@/ui/primitives";
import { InputPanel, OutputPanel, StatusLine, type UndoableText } from "../text/shell";

/**
 * Mobile version of the website's TextTransformTool (kit/TextTransformTool.tsx):
 * input → options → output, with the transform's note / warning / error shown
 * under the result. A thrown Error becomes the error message.
 */

export type TransformResult = string | { output: string; note?: string; warning?: string };

export function TransformTool({
  input,
  transform,
  options,
  sample,
  inputLabel = "Input",
  outputLabel = "Output",
  placeholder,
  fileName,
  mono,
  onSwap,
  stats = true,
}: {
  input: UndoableText;
  transform: (text: string) => TransformResult;
  options?: React.ReactNode;
  sample?: string;
  inputLabel?: string;
  outputLabel?: string;
  placeholder?: string;
  fileName?: string;
  mono?: boolean;
  /** Called with the current output; the screen flips direction and uses it as input. */
  onSwap?: (output: string) => void;
  stats?: boolean;
}) {
  const deferred = useDeferredValue(input.text);
  const res = useMemo(() => {
    if (!deferred) return { output: "" } as { output: string; note?: string; warning?: string; error?: string };
    try {
      const r = transform(deferred);
      return typeof r === "string" ? { output: r } : r;
    } catch (e) {
      return { output: "", error: e instanceof Error ? e.message : String(e) };
    }
  }, [deferred, transform]);
  const err = "error" in res ? (res as { error?: string }).error : undefined;
  return (
    <View style={{ gap: 16 }}>
      {options ? <View style={{ gap: 10 }}>{options}</View> : null}
      <InputPanel title={inputLabel} input={input} sample={sample} placeholder={placeholder} mono={mono} />
      {err ? <Notice tone="error">{err}</Notice> : null}
      {res.warning ? <Notice tone="warning">{res.warning}</Notice> : null}
      <OutputPanel title={outputLabel} value={res.output} fileName={fileName} mono={mono} />
      {onSwap ? <Button small kind="secondary" icon={ArrowLeftRight} title="Swap direction and use the output" disabled={!res.output} onPress={() => onSwap(res.output)} /> : null}
      {res.note ? <StatusLine>{res.note}</StatusLine> : null}
      {stats && deferred ? (
        <StatusLine>
          {Array.from(deferred).length.toLocaleString()} → {Array.from(res.output).length.toLocaleString()} characters
        </StatusLine>
      ) : null}
    </View>
  );
}
