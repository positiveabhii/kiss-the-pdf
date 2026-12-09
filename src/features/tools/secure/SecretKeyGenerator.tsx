"use client";

import { useCallback, useState } from "react";
import { Field, RangeInput, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { GeneratorTool } from "@/features/tools/kit/GeneratorTool";
import { encodeKey, encodedLength, randomBytes, type KeyEncoding } from "./generators";
import { StrengthAside } from "./StrengthAside";

const SIZES = [128, 192, 256, 384, 512, 1024] as const;
type Size = (typeof SIZES)[number];
const ENCODINGS: { value: KeyEncoding; label: string }[] = [
  { value: "hex", label: "Hex" },
  { value: "base64", label: "Base64" },
  { value: "base64url", label: "Base64url" },
];
type Output = "raw" | "env";

const isEncoding = (v: unknown): v is KeyEncoding => v === "hex" || v === "base64" || v === "base64url";

export default function SecretKeyGenerator({ encoding: initialEncoding, bits: initialBits }: { encoding?: string; bits?: number } = {}) {
  const [bits, setBits] = useState<Size>(SIZES.includes(initialBits as Size) ? (initialBits as Size) : 256);
  const [enc, setEnc] = useState<KeyEncoding>(isEncoding(initialEncoding) ? initialEncoding : "hex");
  const [output, setOutput] = useState<Output>("raw");
  const [varName, setVarName] = useState("SECRET_KEY");
  const [count, setCount] = useState(5);

  const name = varName.trim().replace(/[^A-Za-z0-9_]/g, "_") || "SECRET_KEY";
  const generate = useCallback(
    () =>
      Array.from({ length: count }, () => {
        const key = encodeKey(randomBytes(bits / 8), enc);
        return output === "env" ? `${name}=${key}` : key;
      }),
    [bits, enc, output, name, count]
  );

  return (
    <GeneratorTool
      generate={generate}
      title="Secret keys"
      fileName={output === "env" ? "secrets.env" : "secret-keys.txt"}
      options={
        <>
          <SegmentedControl
            label="Key size"
            size="sm"
            options={SIZES.map((s) => ({ value: String(s), label: `${s}-bit` }))}
            value={String(bits)}
            onChange={(v) => setBits(Number(v) as Size)}
          />
          <SegmentedControl label="Encoding" size="sm" options={ENCODINGS} value={enc} onChange={setEnc} />
          <p className="text-[11px] text-ink-muted">
            {bits / 8} random bytes → {encodedLength(bits, enc)} characters of {enc === "hex" ? "hexadecimal" : enc === "base64" ? "standard Base64 (with = padding)" : "URL-safe Base64 (no padding)"}.
          </p>
          <SegmentedControl
            label="Output"
            size="sm"
            options={[
              { value: "raw", label: "Key only" },
              { value: "env", label: ".env line" },
            ]}
            value={output}
            onChange={(v) => setOutput(v as Output)}
          />
          {output === "env" && (
            <Field label="Variable name" htmlFor="sk-var">
              <TextInput id="sk-var" value={varName} onChange={(e) => setVarName(e.target.value)} spellCheck={false} className="font-mono" />
            </Field>
          )}
          <Field label="How many" htmlFor="sk-count">
            <RangeInput id="sk-count" min={1} max={50} value={count} onChange={setCount} />
          </Field>
        </>
      }
      aside={() => (
        <StrengthAside bits={bits}>
          <ul className="list-disc space-y-1 pl-4 text-[11.5px] text-ink-soft">
            <li>HMAC / JWT HS256 secrets and session or cookie secrets: 256 bits is the right size (HS512: 512).</li>
            <li>AES-256 keys are exactly 256 bits; tools like OpenSSL take them as hex.</li>
            <li>A key is only as safe as where you keep it: store it in a secrets manager or environment variable, never in source control.</li>
          </ul>
        </StrengthAside>
      )}
    />
  );
}
