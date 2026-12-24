"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Eraser, Sparkles, XCircle } from "lucide-react";
import { Checkbox, Field, Notice, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { DIGEST_BITS, digest, encodeDigest, HASH_ALGS, hmac, inputBytes, matchesExpected, type HashAlg, type InputEncoding, type OutputEncoding } from "./hash-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

const SAMPLE = "The quick brown fox jumps over the lazy dog";

const ALG_PROP: Record<string, HashAlg> = { md5: "MD5", sha1: "SHA-1", sha256: "SHA-256", sha384: "SHA-384", sha512: "SHA-512" };

type Row = { alg: HashAlg; bytes: Uint8Array };

/** Text → MD5 / SHA-1 / SHA-256 / SHA-384 / SHA-512, optionally as HMAC, with expected-value check. */
export default function HashGenerator({ alg = "", hmac: hmacDefault = false }: { alg?: string; hmac?: boolean }) {
  const t = useT();
  const focus = ALG_PROP[alg];
  const [input, setInput] = useState("");
  const [inEnc, setInEnc] = useState<InputEncoding>("utf8");
  const [outEnc, setOutEnc] = useState<OutputEncoding>("hex");
  const [useHmac, setUseHmac] = useState(hmacDefault);
  const [key, setKey] = useState("");
  const [keyEnc, setKeyEnc] = useState<InputEncoding>("utf8");
  const [expected, setExpected] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState<string | null>(null);
  const deferred = useDeferredValue(input);
  const run = useRef(0);

  const order = useMemo(() => (focus ? [focus, ...HASH_ALGS.filter((a) => a !== focus)] : [...HASH_ALGS]), [focus]);

  useEffect(() => {
    const id = ++run.current;
    (async () => {
      try {
        const data = inputBytes(deferred, inEnc);
        const k = useHmac ? inputBytes(key, keyEnc, msg("The key")) : null;
        const out = await Promise.all(order.map(async (a) => ({ alg: a, bytes: k ? await hmac(a, k, data) : await digest(a, data) })));
        if (id === run.current) {
          setRows(out);
          setError(null);
        }
      } catch (e) {
        if (id === run.current) setError(errorText(e, t));
      }
    })();
  }, [deferred, inEnc, useHmac, key, keyEnc, order, t]);

  const exp = expected.trim();
  const matched = exp ? rows.find((r) => matchesExpected(r.bytes, exp)) : undefined;
  const byteLen = (() => {
    try {
      return inputBytes(input, inEnc).length;
    } catch {
      return null;
    }
  })();

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="min-w-0 space-y-3">
        <Panel
          title={msg("Text to hash")}
          bodyClassName="p-0"
          actions={
            <>
              <button type="button" onClick={() => setInput(SAMPLE)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft">
                <Sparkles size={13} /> {t("Sample")}
              </button>
              <button type="button" onClick={() => setInput("")} disabled={!input} aria-label={t("Clear input")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("Type or paste text. An empty input has a hash too.")}
            spellCheck={false}
            aria-label={t("Text to hash")}
            className="kp-scroll h-[clamp(140px,calc(100dvh-560px),300px)] w-full resize-none bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>
        <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <div className="flex flex-wrap items-end gap-3">
            <SegmentedControl
              label={msg("Input is")}
              size="sm"
              value={inEnc}
              onChange={setInEnc}
              options={[
                { value: "utf8", label: msg("Text (UTF-8)") },
                { value: "hex", label: msg("Hex bytes") },
                { value: "base64", label: "Base64" },
              ]}
            />
            <SegmentedControl
              label={msg("Output")}
              size="sm"
              value={outEnc}
              onChange={setOutEnc}
              options={[
                { value: "hex", label: "hex" },
                { value: "HEX", label: "HEX" },
                { value: "base64", label: "Base64" },
                { value: "base64url", label: "Base64URL" },
              ]}
            />
          </div>
          <Checkbox id="hash-hmac" label={msg("HMAC (keyed hash)")} checked={useHmac} onChange={setUseHmac} />
          {useHmac && (
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <Field label={msg("Secret key")} htmlFor="hash-key">
                <TextInput id="hash-key" value={key} onChange={(e) => setKey(e.target.value)} placeholder={t("Shared secret")} className="font-mono" autoComplete="off" spellCheck={false} />
              </Field>
              <Field label={msg("Key is")} htmlFor="hash-key-enc">
                <Select
                  id="hash-key-enc"
                  value={keyEnc}
                  onChange={setKeyEnc}
                  options={[
                    { value: "utf8", label: msg("Text") },
                    { value: "hex", label: msg("Hex") },
                    { value: "base64", label: "Base64" },
                  ]}
                />
              </Field>
            </div>
          )}
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            {t("{count} chars", { count: input.length.toLocaleString() })} · {byteLen === null ? t("invalid input") : t("{count} bytes hashed", { count: byteLen.toLocaleString() })}
          </p>
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        <Panel title={useHmac ? msg("HMAC digests") : msg("Digests")} bodyClassName="p-0">
          {error ? (
            <div className="p-3">
              <Notice tone="error">{error}</Notice>
            </div>
          ) : (
            <ul className="divide-y-2 divide-ink/10">
              {rows.map((r, i) => {
                const value = encodeDigest(r.bytes, outEnc);
                const hit = matched === r;
                return (
                  <li key={r.alg} className={cn("flex items-start gap-3 px-3 py-2.5", hit && "bg-mint-soft", focus && i === 0 && !hit && "bg-butter-soft/60")}>
                    <div className="w-[84px] shrink-0 pt-0.5">
                      <p className="font-display text-[13px] font-extrabold text-ink">{useHmac ? `HMAC-${r.alg}` : r.alg}</p>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-muted">{t("{count} bits", { count: DIGEST_BITS[r.alg] })}</p>
                    </div>
                    <code className="min-w-0 flex-1 select-all break-all font-mono text-[12.5px] leading-relaxed text-ink" aria-label={t("{alg} digest", { alg: r.alg })}>
                      {value}
                    </code>
                    <CopyButton text={value} size="icon" label={t("Copy {label}", { label: r.alg })} />
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <div className="space-y-2 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <Field label={msg("Compare with expected hash")} htmlFor="hash-expected" hint={msg("Paste a checksum from a website or release page (hex or Base64). Case and spaces are ignored.")}>
            <TextInput id="hash-expected" value={expected} onChange={(e) => setExpected(e.target.value)} placeholder={t("e.g. 9e107d9d372bb6826bd81d3542a419d6")} className="font-mono" spellCheck={false} />
          </Field>
          {exp && (
            <p className={cn("flex items-center gap-1.5 text-sm font-bold", matched ? "text-ink" : "text-coral")} aria-live="polite">
              {matched ? <CheckCircle2 size={16} className="text-ink" /> : <XCircle size={16} />}
              {matched ? t("Match: this is the {alg} of the input.", { alg: `${useHmac ? "HMAC-" : ""}${matched.alg}` }) : t("No match with any algorithm above. Check the input text, encoding, trailing newline or key.")}
            </p>
          )}
        </div>
        {(focus === "MD5" || focus === "SHA-1" || !focus) && (
          <Notice tone={focus ? "warning" : "info"}>
            {t("MD5 and SHA-1 are broken for security (collisions can be made on purpose). Use them only for checksums and legacy systems; use SHA-256 or better, or HMAC, for anything an attacker could tamper with. Hashing a file? Use the File Checksum Calculator.")}
          </Notice>
        )}
      </div>
    </div>
  );
}
