"use client";

import { useCallback, useState } from "react";
import { Checkbox } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { TextTransformTool } from "@/features/tools/kit/TextTransformTool";
import { base32Decode, base32Encode, bytesToHex, hexToBytes, utf8OrNull, type Base32Variant } from "./base32-core";

type Mode = "encode" | "decode";
type Bytes = "text" | "hex";

const NAMES: Record<Base32Variant, string> = { rfc4648: "Base32", hex: "Base32hex", crockford: "Crockford Base32" };

/** Base32 encode/decode: RFC 4648, Base32hex and Crockford, UTF-8 text or raw hex bytes. */
export default function Base32Encoder({ mode: initialMode = "encode" }: { mode?: string }) {
  const [mode, setMode] = useState<Mode>(initialMode === "decode" ? "decode" : "encode");
  const [variant, setVariant] = useState<Base32Variant>("rfc4648");
  const [pad, setPad] = useState(true);
  const [bytesAs, setBytesAs] = useState<Bytes>("text");

  const transform = useCallback(
    (input: string) => {
      if (mode === "encode") {
        const bytes = bytesAs === "hex" ? hexToBytes(input) : new TextEncoder().encode(input);
        const output = base32Encode(bytes, variant, pad);
        return { output, note: `${bytes.length.toLocaleString()} bytes → ${output.length.toLocaleString()} ${NAMES[variant]} characters.` };
      }
      const bytes = base32Decode(input, variant);
      if (bytesAs === "hex") return { output: bytesToHex(bytes), note: `${bytes.length.toLocaleString()} bytes decoded.` };
      const text = utf8OrNull(bytes);
      if (text === null)
        return {
          output: bytesToHex(bytes),
          warning: "The decoded bytes are not valid UTF-8 text (probably binary data such as a key or a file), so they are shown as hex.",
        };
      return { output: text, note: `${bytes.length.toLocaleString()} bytes decoded as UTF-8 text.` };
    },
    [mode, variant, pad, bytesAs]
  );

  const encoding = mode === "encode";
  return (
    <TextTransformTool
      transform={transform}
      sample={encoding ? (bytesAs === "hex" ? "48 65 6c 6c 6f 21 de ad be ef" : "Hello, Base32! Ünïcödé works too.") : "JBSWY3DPEBLW64TMMQQQ===="}
      inputLabel={encoding ? (bytesAs === "hex" ? "Hex bytes" : "Text") : NAMES[variant]}
      outputLabel={encoding ? NAMES[variant] : bytesAs === "hex" ? "Hex bytes" : "Text"}
      inputPlaceholder={encoding ? (bytesAs === "hex" ? "48 65 6c 6c 6f" : "Type or paste text to encode") : "Paste Base32, e.g. MZXW6YTBOI======"}
      outputFileName={encoding ? "base32.txt" : "decoded.txt"}
      acceptFile=".txt,text/plain"
      swappable
      options={
        <>
          <SegmentedControl
            label="Mode"
            size="sm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "encode", label: "Encode" },
              { value: "decode", label: "Decode" },
            ]}
          />
          <SegmentedControl
            label="Alphabet"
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
            label={encoding ? "Input is" : "Show result as"}
            size="sm"
            value={bytesAs}
            onChange={setBytesAs}
            options={[
              { value: "text", label: "UTF-8 text" },
              { value: "hex", label: "Hex bytes" },
            ]}
          />
          {encoding && variant !== "crockford" && <Checkbox id="b32-pad" label="Pad with =" checked={pad} onChange={setPad} />}
        </>
      }
    />
  );
}
