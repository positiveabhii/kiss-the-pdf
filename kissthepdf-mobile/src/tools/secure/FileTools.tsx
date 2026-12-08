import { File as FsFile } from "expo-file-system";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { FilePlus2, Trash2 } from "lucide-react-native";
import { ALGO_LABEL, ALGORITHMS, checksumFile, createHasher, parseExpected, verify, type Algorithm } from "@web/features/tools/secure/checksum";
import { toHex } from "@web/features/tools/secure/bytes";
import { HEAD_BYTES, TAIL_BYTES, checkName, detect, extensionOf, findZipDirectory, firstZipEntry, hexDump, readZipNames, type Check, type Detection } from "@web/features/tools/secure/filetype";
import { CopyButton, ShareTextButton } from "@/kit/results";
import { nextFrame, openSource } from "@/lib/file-stream";
import { errorMessage, formatBytes, type PickedFile } from "@/lib/files";
import { useTheme } from "@/theme/theme";
import { Button, Card, Chip, Field, Notice, Row, Segmented, T, TextField } from "@/ui/primitives";
import { ProgressBar, pickAnyFile } from "./ui";

/*
 * File Checksum Calculator and File Type Checker: mobile screens for
 * kissthepdf-web/src/features/tools/secure/{FileChecksum,FileTypeChecker}.tsx, using the website's
 * own checksum.ts / sha.ts / filetype.ts. Files are read from the phone only.
 */

type Digests = Partial<Record<Algorithm, string>>;
const NATIVE: Record<Algorithm, "MD5" | "SHA-1" | "SHA-256" | "SHA-384" | "SHA-512"> = { md5: "MD5", sha1: "SHA-1", sha256: "SHA-256", sha384: "SHA-384", sha512: "SHA-512" };
const JS_CHUNK = 1024 * 1024;

/**
 * Hashes a file. Uses expo-file-system's native File.digest (fast, streams in
 * native code) and falls back to the website's pure-TS hashers, read 1 MB at a
 * time through a FileHandle, if the native call isn't available or fails.
 */
async function hashFile(uri: string, algos: readonly Algorithm[], onProgress: (done: number, total: number) => void, stopped: () => boolean): Promise<Digests> {
  const file = new FsFile(uri);
  if (typeof (file as { digest?: unknown }).digest === "function") {
    try {
      const out: Digests = {};
      for (const a of algos) {
        if (stopped()) throw new Error("cancelled");
        out[a] = (await file.digest(NATIVE[a])).toLowerCase();
      }
      return out;
    } catch (e) {
      if (stopped()) throw e;
      // fall through to the JS path
    }
  }
  const src = openSource(uri);
  try {
    const hashers = algos.map((a) => [a, createHasher(a)] as const);
    for (let off = 0; off < src.size; off += JS_CHUNK) {
      if (stopped()) throw new Error("cancelled");
      const chunk = await src.read(off, off + JS_CHUNK);
      for (const [, h] of hashers) h.update(chunk);
      onProgress(Math.min(off + JS_CHUNK, src.size), src.size);
      await nextFrame();
    }
    const out: Digests = {};
    for (const [a, h] of hashers) out[a] = toHex(h.digest());
    return out;
  } finally {
    src.close();
  }
}

/* --------------------------------------------------------------- Checksum */

type HashRow = { key: string; file: PickedFile; digests?: Digests; error?: string };
let seq = 0;

export function FileChecksum() {
  const c = useTheme();
  const [algos, setAlgos] = useState<Algorithm[]>(["sha256"]);
  const [rows, setRows] = useState<HashRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ name: string; done: number; total: number } | null>(null);
  const [expected, setExpected] = useState("");
  const [upper, setUpper] = useState(false);
  const stop = useRef(false);
  useEffect(
    () => () => {
      stop.current = true;
    },
    []
  );

  const toggle = (a: Algorithm) => setAlgos((list) => (list.includes(a) ? (list.length > 1 ? list.filter((x) => x !== a) : list) : ALGORITHMS.filter((x) => x === a || list.includes(x))));

  const run = async (files: PickedFile[], which: Algorithm[]) => {
    if (!files.length) return;
    stop.current = false;
    setBusy(true);
    const added = files.map((file) => ({ key: `h${++seq}`, file }));
    setRows((r) => [...added, ...r]);
    for (const { key, file } of added) {
      if (stop.current) break;
      setProgress({ name: file.name, done: 0, total: file.size });
      try {
        const digests = await hashFile(file.uri, which, (done, total) => setProgress({ name: file.name, done, total }), () => stop.current);
        setRows((r) => r.map((x) => (x.key === key ? { ...x, digests } : x)));
      } catch (e) {
        const msg = errorMessage(e);
        setRows((r) => r.map((x) => (x.key === key ? { ...x, error: msg === "cancelled" ? "Cancelled." : msg } : x)));
      }
    }
    setProgress(null);
    setBusy(false);
  };

  const pick = async () => {
    try {
      await run(await pickAnyFile(true), algos);
    } catch (e) {
      setRows((r) => [{ key: `h${++seq}`, file: { uri: "", name: "File", size: 0, mimeType: "" }, error: errorMessage(e) }, ...r]);
    }
  };

  const parsed = parseExpected(expected);
  const done = rows.filter((r) => r.digests);
  const sumText = done.length ? checksumFile(done.map((r) => ({ name: r.file.name, digests: r.digests! })), algos, upper) : "";

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <T variant="label">Algorithms</T>
        <Row wrap>
          {ALGORITHMS.map((a) => (
            <Chip key={a} label={ALGO_LABEL[a]} active={algos.includes(a)} onPress={() => toggle(a)} />
          ))}
        </Row>
        <T variant="small">SHA-256 is what most download pages publish. MD5 and SHA-1 still catch accidental damage, but they can be forged on purpose.</T>
        <Button icon={FilePlus2} title={rows.length ? "Add more files" : "Choose files to hash"} onPress={pick} disabled={busy} />
        {rows.length && !busy ? <Button small kind="secondary" title="Re-hash all with these algorithms" onPress={() => {
              const files = rows.map((r) => r.file).filter((f) => f.uri).reverse();
              setRows([]);
              void run(files, algos);
            }}
          /> : null}
      </Card>

      {progress ? (
        <Card>
          <T variant="small" numberOfLines={1}>
            {progress.name}
          </T>
          <ProgressBar done={progress.done} total={progress.total} label="Hashing" />
          <Button small kind="secondary" title="Cancel" onPress={() => (stop.current = true)} />
        </Card>
      ) : null}

      <Card>
        <Field label="Compare with (optional)" hint='Paste a hash, a sha256sum line ("hash  file.iso"), a BSD line ("SHA256 (file) = hash") or an SRI value ("sha384-…").'>
          <TextField mono multiline value={expected} onChangeText={setExpected} autoCapitalize="none" placeholder="e3b0c44298fc1c149afbf4c8996fb924…" style={{ minHeight: 70 }} />
        </Field>
        {parsed.errors.map((e) => (
          <Notice key={e} tone="warning">
            {e}
          </Notice>
        ))}
      </Card>

      {rows.map((r) => {
        const v = r.digests && parsed.entries.length ? verify(r.file.name, r.digests, parsed.entries) : null;
        return (
          <Card key={r.key} tint={v?.status === "match" ? c.successSoft : v?.status === "mismatch" ? c.dangerSoft : undefined}>
            <Row style={{ justifyContent: "space-between" }}>
              <View style={{ flex: 1 }}>
                <T variant="bodyBold" numberOfLines={2}>
                  {r.file.name}
                </T>
                <T variant="small">{formatBytes(r.file.size)}</T>
              </View>
              <Button small kind="ghost" icon={Trash2} title="Remove" accessibilityLabel={`Remove ${r.file.name}`} onPress={() => setRows((list) => list.filter((x) => x.key !== r.key))} />
            </Row>
            {r.error ? <Notice tone="error">{r.error}</Notice> : null}
            {!r.digests && !r.error ? <T variant="small">Waiting…</T> : null}
            {v && v.status !== "none" ? (
              <Notice tone={v.status === "match" ? "success" : "error"} title={v.status === "match" ? `${ALGO_LABEL[v.algo]} matches` : `${ALGO_LABEL[v.algo]} does NOT match`}>
                {v.status === "match" ? "The file is exactly the one the hash was published for." : "The file is different from the one the hash describes: it was damaged, changed or is a different version. Don't trust it."}
              </Notice>
            ) : null}
            {r.digests
              ? (Object.keys(r.digests) as Algorithm[]).map((a) => (
                  <View key={a} style={{ gap: 4 }}>
                    <T variant="label">{ALGO_LABEL[a]}</T>
                    <T selectable variant="mono">
                      {upper ? r.digests![a]!.toUpperCase() : r.digests![a]}
                    </T>
                    <CopyButton text={upper ? r.digests![a]!.toUpperCase() : r.digests![a]!} label={`Copy ${ALGO_LABEL[a]}`} />
                  </View>
                ))
              : null}
          </Card>
        );
      })}

      {sumText ? (
        <Card>
          <Segmented
            label="Letters"
            value={upper ? "upper" : "lower"}
            onChange={(v) => setUpper(v === "upper")}
            options={[
              { value: "lower", label: "lowercase" },
              { value: "upper", label: "UPPERCASE" },
            ]}
          />
          <T variant="label">Checksum file</T>
          <T selectable variant="mono">
            {sumText}
          </T>
          <Row wrap>
            <CopyButton text={sumText} label="Copy all" />
            <ShareTextButton text={sumText} fileName={algos.length === 1 ? `${algos[0]}sum.txt` : "checksums.txt"} />
          </Row>
        </Card>
      ) : null}
      <Notice>Files are hashed on your phone and never uploaded. Large files are read in pieces, so their size isn&apos;t limited by memory.</Notice>
    </View>
  );
}

/* --------------------------------------------------------------- File type */

type TypeRow = { key: string; file: PickedFile; det?: Detection; checks?: Check[]; head?: Uint8Array; zipCount?: number; sha256?: string; error?: string };

async function analyse(file: PickedFile): Promise<Pick<TypeRow, "det" | "checks" | "head" | "zipCount">> {
  const src = openSource(file.uri);
  try {
    const size = src.size || file.size;
    const head = await src.read(0, HEAD_BYTES);
    const tail = await src.read(Math.max(0, size - 66 * 1024), size);
    let zipEntries: string[] | undefined;
    let zipFirstContent: string | undefined;
    if (head[0] === 0x50 && head[1] === 0x4b) {
      const dir = findZipDirectory(tail, size);
      if (dir && dir.size <= 16 * 1024 * 1024) zipEntries = readZipNames(await src.read(dir.offset, dir.offset + dir.size));
      const first = firstZipEntry(head);
      if (first?.name === "mimetype") zipFirstContent = first.content;
    }
    const det = detect(head, { tail: tail.subarray(Math.max(0, tail.length - TAIL_BYTES)), zipEntries, zipFirstContent });
    return { det, checks: checkName(file.name, det), head: head.subarray(0, 256), zipCount: zipEntries?.length };
  } finally {
    src.close();
  }
}

function verdict(checks: Check[] | undefined): { text: string; level: Check["level"] } {
  const worst = checks?.some((x) => x.level === "danger") ? "danger" : checks?.some((x) => x.level === "warning") ? "warning" : checks?.some((x) => x.level === "ok") ? "ok" : "info";
  return { text: { danger: "Suspicious", warning: "Mismatch", ok: "Matches", info: "Unconfirmed" }[worst], level: worst };
}

const TONE = { ok: "success", info: "info", warning: "warning", danger: "error" } as const;

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <T variant="label">{label}</T>
      <T selectable>{value}</T>
    </View>
  );
}

export function FileTypeChecker() {
  const [rows, setRows] = useState<TypeRow[]>([]);
  const [dumpLen, setDumpLen] = useState<128 | 256>(128);
  const [err, setErr] = useState<string | null>(null);
  const patch = (key: string, p: Partial<TypeRow>) => setRows((list) => list.map((r) => (r.key === key ? { ...r, ...p } : r)));

  const add = async () => {
    setErr(null);
    let files: PickedFile[];
    try {
      files = await pickAnyFile(true);
    } catch (e) {
      setErr(errorMessage(e));
      return;
    }
    const added = files.map((file) => ({ key: `t${++seq}`, file }));
    setRows((list) => [...added, ...list]);
    for (const { key, file } of added) {
      try {
        patch(key, await analyse(file));
      } catch (e) {
        patch(key, { error: errorMessage(e) || "This file couldn't be read." });
        continue;
      }
      hashFile(file.uri, ["sha256"], () => {}, () => false)
        .then((d) => patch(key, { sha256: d.sha256 }))
        .catch(() => {});
    }
  };

  return (
    <View style={{ gap: 16 }}>
      <Button icon={FilePlus2} title={rows.length ? "Check more files" : "Choose files to check"} onPress={add} />
      {err ? <Notice tone="error">{err}</Notice> : null}
      {rows.length ? (
        <Row style={{ justifyContent: "space-between" }}>
          <Segmented
            label="Hex dump"
            value={dumpLen}
            onChange={setDumpLen}
            options={[
              { value: 128, label: "128 B" },
              { value: 256, label: "256 B" },
            ]}
          />
          <Button small kind="ghost" icon={Trash2} title="Clear" onPress={() => setRows([])} />
        </Row>
      ) : null}
      {rows.map((r) => {
        const v = verdict(r.checks);
        const ext = extensionOf(r.file.name);
        return (
          <Card key={r.key}>
            <T variant="bodyBold">{r.file.name}</T>
            {r.det ? (
              <Notice tone={TONE[v.level]} title={v.text}>
                {`${r.det.label}${r.det.detail ? ` · ${r.det.detail}` : ""}${r.zipCount !== undefined ? ` · ${r.zipCount} entries` : ""}`}
              </Notice>
            ) : null}
            {r.error ? <Notice tone="error">{r.error}</Notice> : null}
            {!r.det && !r.error ? <T variant="small">Reading the header…</T> : null}
            {r.det ? (
              <>
                <Fact label="MIME type" value={r.det.mime} />
                <Fact
                  label="Extension"
                  value={`${ext ? `.${ext}` : "none"}${r.det.exts.filter(Boolean).length ? ` (expected ${r.det.exts.filter(Boolean).slice(0, 4).map((e) => `.${e}`).join(", ")})` : ""}`}
                />
                <Fact label="Size" value={`${formatBytes(r.file.size)} (${r.file.size.toLocaleString("en")} bytes)`} />
                {r.checks?.map((ch, i) => (
                  <Notice key={i} tone={TONE[ch.level]}>
                    {ch.message}
                  </Notice>
                ))}
              </>
            ) : null}
            <View style={{ gap: 4 }}>
              <T variant="label">SHA-256</T>
              {r.sha256 ? (
                <>
                  <T selectable variant="mono">
                    {r.sha256}
                  </T>
                  <CopyButton text={r.sha256} label="Copy SHA-256" />
                </>
              ) : (
                <T variant="small">Hashing…</T>
              )}
            </View>
            {r.head ? (
              <View style={{ gap: 4 }}>
                <T variant="label">First {Math.min(dumpLen, r.head.length)} bytes</T>
                <T selectable variant="mono" style={{ fontSize: 10, lineHeight: 14 }}>
                  {hexDump(r.head, dumpLen) || "(empty)"}
                </T>
              </View>
            ) : null}
          </Card>
        );
      })}
      <T variant="small">
        A matching signature doesn&apos;t make a file safe, and this isn&apos;t a virus scan: it tells you what the file really is so you can decide whether to open it.
      </T>
    </View>
  );
}
