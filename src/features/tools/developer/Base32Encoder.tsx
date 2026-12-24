"use client";

import { useCallback, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { base32Decode, base32Encode, bytesToHex, hexToBytes, utf8OrNull, type Base32Variant } from "./base32-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

type Mode = "encode" | "decode";
type Bytes = "text" | "hex";

const NAMES: Record<Base32Variant, string> = { rfc4648: "Base32", hex: "Base32hex", crockford: "Crockford Base32" };

/** Base32 encode/decode: RFC 4648, Base32hex and Crockford, UTF-8 text or raw hex bytes. */
export default function Base32Encoder({ mode: initialMode = "encode" }: { mode?: string }) {
  const t = useT();
  const [mode, setMode] = useState<Mode>(initialMode === "decode" ? "decode" : "encode");
  const [variant, setVariant] = useState<Base32Variant>("rfc4648");
  const [pad, setPad] = useState(true);
  const [bytesAs, setBytesAs] = useState<Bytes>("text");

  const run = useCallback(
    (input: string) => {
      if (mode === "encode") {
        const bytes = bytesAs === "hex" ? hexToBytes(input) : new TextEncoder().encode(input);
        const output = base32Encode(bytes, variant, pad);
        return { output, note: t("{bytes} bytes → {count} {variant} characters.", { bytes: bytes.length.toLocaleString(), count: output.length.toLocaleString(), variant: NAMES[variant] }) };
      }
      const bytes = base32Decode(input, variant);
      if (bytesAs === "hex") return { output: bytesToHex(bytes), note: t("{count} bytes decoded.", { count: bytes.length.toLocaleString() }) };
      const text = utf8OrNull(bytes);
      if (text === null)
        return {
          output: bytesToHex(bytes),
          warning: t("The decoded bytes are not valid UTF-8 text (probably binary data such as a key or a file), so they are shown as hex."),
        };
      return { output: text, note: t("{count} bytes decoded as UTF-8 text.", { count: bytes.length.toLocaleString() }) };
    },
    [mode, variant, pad, bytesAs, t]
  );

  const transform = useCallback(
    (input: string) => {
      try {
        return run(input);
      } catch (e) {
        throw new Error(errorText(e, t));
      }
    },
    [run, t]
  );

  const encoding = mode === "encode";
  return (
    <TextTransformTool
      transform={transform}
      sample={encoding ? (bytesAs === "hex" ? "48 65 6c 6c 6f 21 de ad be ef" : "Hello, Base32! Ünïcödé works too.") : "JBSWY3DPEBLW64TMMQQQ===="}
      inputLabel={encoding ? (bytesAs === "hex" ? msg("Hex bytes") : msg("Text")) : NAMES[variant]}
      outputLabel={encoding ? NAMES[variant] : bytesAs === "hex" ? msg("Hex bytes") : msg("Text")}
      inputPlaceholder={encoding ? (bytesAs === "hex" ? "48 65 6c 6c 6f" : msg("Type or paste text to encode")) : msg("Paste Base32, e.g. MZXW6YTBOI======")}
      outputFileName={encoding ? "base32.txt" : "decoded.txt"}
      acceptFile=".txt,text/plain"
      swappable
      options={
        <>
          <SegmentedControl
            label={msg("Mode")}
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "encode", label: msg("Encode") },
              { value: "decode", label: msg("Decode") },
            ]}
          />
          <SegmentedControl
            label={msg("Alphabet")}
            size="sm"
            value={variant}
            onChange={setVariant}
            options={[
              { value: "rfc4648", label: "RFC 4648" },
              { value: "hex", label: "Base32hex" },
              { value: "crockford", label: "Crockford" },
            ]}
          />
          <SegmentedControl
            label={encoding ? msg("Input is") : msg("Show result as")}
            size="sm"
            value={bytesAs}
            onChange={setBytesAs}
            options={[
              { value: "text", label: msg("UTF-8 text") },
              { value: "hex", label: msg("Hex bytes") },
            ]}
          />
          {encoding && variant !== "crockford" && <Checkbox id="b32-pad" label={msg("Pad with =")} checked={pad} onChange={setPad} />}
        </>
      }
    />
  );
}
