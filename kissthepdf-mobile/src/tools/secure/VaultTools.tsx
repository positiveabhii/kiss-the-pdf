import * as Clipboard from "expo-clipboard";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { ClipboardPaste, FilePlus2, Lock, Unlock } from "lucide-react-native";
import { SAMPLE_CIPHERTEXT, SAMPLE_PASSWORD } from "@web/features/tools/secure/vault-sample";
import { decryptStream, decryptText, encryptStream, encryptText, encryptedFileName, isVault, safeOutputName, VaultError, type FileMeta, type VaultPhase } from "@web/features/tools/secure/vault";
import { CopyButton, ShareTextButton } from "@/kit/results";
import { createSink, openSource, type StreamSink, type StreamSource } from "@/lib/file-stream";
import { formatBytes, safeFileName, type PickedFile } from "@/lib/files";
import { FileCard } from "@/tools/shared/pdf-input";
import { ResultPanel, type ToolOutput } from "@/tools/shared/output";
import { Button, Card, Field, Notice, T, TextField, Toggle } from "@/ui/primitives";
import { KEY_NOTE, PasswordFields, ProgressBar, ProtectsNotice, encryptBlocker, pickAnyFile, vaultMessage } from "./ui";

/*
 * Encrypt File, Decrypt File, Encrypt Text, Decrypt Text: mobile screens for
 * kissthepdf-web/src/features/tools/secure/{EncryptFile,DecryptFile,EncryptText,DecryptText}.tsx.
 * The format (KTPV v1) and crypto are the website's (src/web/features/tools/secure/vault.ts, @noble
 * instead of Web Crypto). Files stream through expo-file-system 4 MB at a time.
 */

type Progress = { phase: VaultPhase; done: number; total: number };

function useJob() {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);
  const run = async (work: (signal: AbortSignal, onPhase: (p: VaultPhase) => void, onProgress: (d: number, t: number) => void) => Promise<void>) => {
    abort.current?.abort();
    const ctl = new AbortController();
    abort.current = ctl;
    setBusy(true);
    setError(null);
    setProgress({ phase: "key", done: 0, total: 0 });
    try {
      await work(
        ctl.signal,
        (phase) => setProgress((p) => ({ done: 0, total: 0, ...p, phase })),
        (done, total) => setProgress({ phase: "data", done, total })
      );
    } catch (e) {
      if (!(e instanceof VaultError && e.code === "aborted")) setError(vaultMessage(e));
    } finally {
      setBusy(false);
      setProgress(null);
      if (abort.current === ctl) abort.current = null;
    }
  };
  const cancel = () => abort.current?.abort();
  return { busy, progress, error, setError, run, cancel };
}

function Working({ progress, verb, onCancel }: { progress: Progress | null; verb: string; onCancel: () => void }) {
  if (!progress) return null;
  return (
    <Card>
      {progress.phase === "key" ? (
        <>
          <T variant="bodyBold" accessibilityLiveRegion="polite">
            Deriving the key from your password…
          </T>
          <T variant="small">{KEY_NOTE}</T>
        </>
      ) : (
        <ProgressBar done={progress.done} total={progress.total} label={verb} />
      )}
      <Button kind="secondary" small title="Cancel" onPress={onCancel} />
    </Card>
  );
}

function PickButton({ title, onPicked, disabled }: { title: string; onPicked: (f: PickedFile) => void; disabled?: boolean }) {
  const [err, setErr] = useState<string | null>(null);
  return (
    <View style={{ gap: 8 }}>
      <Button
        icon={FilePlus2}
        title={title}
        disabled={disabled}
        onPress={async () => {
          setErr(null);
          try {
            const [f] = await pickAnyFile();
            if (f) onPicked(f);
          } catch (e) {
            setErr(vaultMessage(e));
          }
        }}
      />
      {err ? <Notice tone="error">{err}</Notice> : null}
    </View>
  );
}

/** Streams `file` through `work` into a new result file; deletes the partial result on failure. */
async function streamJob(file: PickedFile, outName: string, outMime: string, work: (src: StreamSource, sink: StreamSink) => Promise<void>) {
  const src = openSource(file.uri);
  const sink = createSink(outName, outMime);
  try {
    await work(src, sink);
    return sink.finish();
  } catch (e) {
    sink.discard();
    throw e;
  } finally {
    src.close();
  }
}

/* ------------------------------------------------------------- Encrypt File */

export function EncryptFile() {
  const [file, setFile] = useState<PickedFile | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [hideName, setHideName] = useState(false);
  const [out, setOut] = useState<ToolOutput | null>(null);
  const job = useJob();
  const blocker = encryptBlocker(password, confirm);

  const go = () =>
    job.run(async (signal, onPhase, onProgress) => {
      if (!file) return;
      const saved = await streamJob(file, encryptedFileName(file.name, hideName), "application/octet-stream", (src, sink) =>
        encryptStream(src, sink, password, hideName ? {} : { name: file.name, type: file.mimeType }, { signal, onPhase, onProgress })
      );
      setOut({
        kind: "file",
        file: saved,
        summary: `Encrypted ${formatBytes(file.size)}. Open it later with Decrypt File in this app or on kissthepdf.space, using the same password.`,
      });
    });

  const reset = () => {
    setFile(null);
    setOut(null);
    setPassword("");
    setConfirm("");
  };

  if (out) return <ResultPanel output={out} onReset={reset} />;
  return (
    <View style={{ gap: 16 }}>
      {file ? <FileCard file={file} onChange={job.busy ? undefined : () => setFile(null)} /> : <PickButton title="Choose a file to encrypt" onPicked={setFile} />}
      {file ? (
        <Card>
          <PasswordFields password={password} onPassword={setPassword} confirm={confirm} onConfirm={setConfirm} />
          <Toggle label="Hide the file name" hint='Saves as "encrypted.ktpv" and leaves the original name out of the encrypted file.' checked={hideName} onChange={setHideName} />
          <Button icon={Lock} title="Encrypt file" disabled={!!blocker || job.busy} busy={job.busy} onPress={go} accessibilityLabel={blocker ? `Encrypt file. ${blocker}` : "Encrypt file"} />
        </Card>
      ) : null}
      <Working progress={job.progress} verb="Encrypting" onCancel={job.cancel} />
      {job.error ? <Notice tone="error">{job.error}</Notice> : null}
      <ProtectsNotice />
    </View>
  );
}

/* ------------------------------------------------------------- Decrypt File */

export function DecryptFile() {
  const [file, setFile] = useState<PickedFile | null>(null);
  const [password, setPassword] = useState("");
  const [warn, setWarn] = useState<string | null>(null);
  const [out, setOut] = useState<ToolOutput | null>(null);
  const job = useJob();

  const choose = async (f: PickedFile) => {
    setFile(f);
    setWarn(null);
    job.setError(null);
    try {
      const src = openSource(f.uri);
      try {
        const head = await src.read(0, 4);
        if (!isVault(head)) setWarn("This file doesn't start with the KTPV signature, so it wasn't made by Encrypt File or Encrypt Text. Decrypting will fail.");
      } finally {
        src.close();
      }
    } catch (e) {
      setWarn(vaultMessage(e));
    }
  };

  const go = () =>
    job.run(async (signal, onPhase, onProgress) => {
      if (!file) return;
      // The real name is only known after the metadata decrypts, so write to a temporary name first.
      const tmpName = `decrypting-${Date.now()}.part`;
      let meta: FileMeta | null = null;
      const saved = await streamJob(file, tmpName, "application/octet-stream", async (src, sink) => {
        meta = (await decryptStream(src, sink, password, { signal, onPhase, onProgress })).meta;
      });
      const m = meta as FileMeta | null;
      const name = safeFileName(safeOutputName(m ?? { size: 0 }, file.name));
      const { File } = await import("expo-file-system");
      const tmp = new File(saved.uri);
      const dir = tmp.parentDirectory;
      const target = new File(dir, name);
      if (target.exists) target.delete();
      tmp.rename(name);
      const final = new File(dir, name);
      setOut({
        kind: "file",
        file: { uri: final.uri, name, size: saved.size, mimeType: m?.type || "application/octet-stream" },
        summary: m?.text ? "This was encrypted text. You can also paste it into Decrypt Text." : `Decrypted and verified: nothing was changed since it was encrypted.`,
      });
    });

  const reset = () => {
    setFile(null);
    setOut(null);
    setPassword("");
  };

  if (out) return <ResultPanel output={out} onReset={reset} />;
  return (
    <View style={{ gap: 16 }}>
      {file ? <FileCard file={file} onChange={job.busy ? undefined : () => setFile(null)} /> : <PickButton title="Choose a .ktpv file" onPicked={choose} />}
      {warn ? <Notice tone="warning">{warn}</Notice> : null}
      {file ? (
        <Card>
          <PasswordFields password={password} onPassword={setPassword} />
          <Button icon={Unlock} title="Decrypt file" disabled={!password || job.busy} busy={job.busy} onPress={go} />
        </Card>
      ) : null}
      <Working progress={job.progress} verb="Decrypting" onCancel={job.cancel} />
      {job.error ? <Notice tone="error">{job.error}</Notice> : null}
      <Notice>Works with files from Encrypt File in this app or on kissthepdf.space. The file is checked piece by piece; any change or a wrong password stops it.</Notice>
    </View>
  );
}

/* ------------------------------------------------------------- Encrypt Text */

export function EncryptText() {
  const [text, setText] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const job = useJob();
  const blocker = !text ? "Type or paste the text to encrypt." : encryptBlocker(password, confirm);

  const go = () =>
    job.run(async (signal, onPhase) => {
      setResult(null);
      setResult(await encryptText(text, password, { signal, onPhase }));
    });

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Text to encrypt">
          <TextField multiline value={text} onChangeText={(t) => (setText(t), setResult(null))} placeholder="A message, a recovery code, a note…" autoCapitalize="none" />
        </Field>
        <PasswordFields password={password} onPassword={(v) => (setPassword(v), setResult(null))} confirm={confirm} onConfirm={setConfirm} />
        <Button icon={Lock} title="Encrypt text" disabled={!!blocker || job.busy} busy={job.busy} onPress={go} accessibilityLabel={blocker ? `Encrypt text. ${blocker}` : "Encrypt text"} />
      </Card>
      <Working progress={job.progress} verb="Encrypting" onCancel={job.cancel} />
      {job.error ? <Notice tone="error">{job.error}</Notice> : null}
      {result ? (
        <Card>
          <T variant="label">Encrypted text (Base64)</T>
          <T selectable variant="mono">
            {result}
          </T>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            <CopyButton text={result} />
            <ShareTextButton text={result} fileName="encrypted-text.txt" />
          </View>
          <T variant="small">Send it any way you like. The recipient needs the password and Decrypt Text (in this app or on kissthepdf.space). Share the password separately.</T>
        </Card>
      ) : null}
      <ProtectsNotice />
    </View>
  );
}

/* ------------------------------------------------------------- Decrypt Text */

export function DecryptText() {
  const [armored, setArmored] = useState("");
  const [password, setPassword] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const job = useJob();

  const go = () =>
    job.run(async (signal, onPhase) => {
      setResult(null);
      setResult((await decryptText(armored, password, { signal, onPhase })).text);
    });

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="Encrypted text">
          <TextField multiline mono value={armored} onChangeText={(t) => (setArmored(t), setResult(null))} placeholder="S1RQVgEB…" autoCapitalize="none" />
        </Field>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Button
            small
            kind="secondary"
            icon={ClipboardPaste}
            title="Paste"
            onPress={async () => {
              const t = await Clipboard.getStringAsync();
              if (t) {
                setArmored(t);
                setResult(null);
              }
            }}
          />
          <Button
            small
            kind="ghost"
            title="Try a sample"
            onPress={() => {
              setArmored(SAMPLE_CIPHERTEXT);
              setPassword(SAMPLE_PASSWORD);
              setResult(null);
            }}
          />
        </View>
        <PasswordFields password={password} onPassword={(v) => (setPassword(v), setResult(null))} />
        <Button icon={Unlock} title="Decrypt text" disabled={!armored.trim() || !password || job.busy} busy={job.busy} onPress={go} />
      </Card>
      <Working progress={job.progress} verb="Decrypting" onCancel={job.cancel} />
      {job.error ? <Notice tone="error">{job.error}</Notice> : null}
      {result !== null ? (
        <Card>
          <T variant="label">Decrypted text</T>
          <T selectable>{result || "(empty message)"}</T>
          <CopyButton text={result} />
        </Card>
      ) : null}
      <Notice>Reads text from Encrypt Text in this app or on kissthepdf.space. The sample&apos;s password is &quot;{SAMPLE_PASSWORD}&quot;.</Notice>
    </View>
  );
}
