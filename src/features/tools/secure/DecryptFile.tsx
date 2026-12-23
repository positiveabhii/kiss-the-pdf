"use client";

import Link from "@/i18n/link";
import { useEffect, useRef, useState } from "react";
import { FileKey2, RotateCcw } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Notice, PrimaryButton, SecondaryButton } from "@/features/tools/core/ui";
import { bytes, num } from "@/features/tools/kit/format";
import { DownloadButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { FileCard, LargeFileNotice, PasswordFields, ProgressBar, vaultMessage } from "./VaultUi";
import { HEADER_SIZE, decryptBlob, parseHeader, safeOutputName, type VaultHeader } from "./vault";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

type Phase =
  | { kind: "idle" }
  | { kind: "working"; done: number; total: number }
  | { kind: "done"; blob: Blob; fileName: string; type: string; text: boolean }
  | { kind: "error"; message: string };

type Inspect = { file: File; header: VaultHeader | null; error: string | null };

export default function DecryptFile() {
  const t = useT();
  const [picked, setPicked] = useState<Inspect | null>(null);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const pick = async (file: File) => {
    setPhase({ kind: "idle" });
    try {
      const header = parseHeader(new Uint8Array(await file.slice(0, HEADER_SIZE).arrayBuffer()));
      setPicked({ file, header, error: null });
    } catch (e) {
      setPicked({ file, header: null, error: vaultMessage(e) });
    }
  };

  const reset = () => {
    abort.current?.abort();
    setPicked(null);
    setPassword("");
    setPhase({ kind: "idle" });
  };

  const working = phase.kind === "working";
  const blocker = !picked?.header ? msg("Choose a file encrypted with Encrypt File.") : !password ? msg("Enter the password.") : null;

  const run = async () => {
    if (!picked?.header || blocker || working) return;
    const ctrl = new AbortController();
    abort.current = ctrl;
    setPhase({ kind: "working", done: 0, total: picked.file.size });
    try {
      const { blob, meta } = await decryptBlob(picked.file, password, {
        signal: ctrl.signal,
        onProgress: (done, total) => setPhase({ kind: "working", done, total }),
      });
      setPhase({
        kind: "done",
        blob,
        fileName: meta.text ? "decrypted-text.txt" : safeOutputName(meta, picked.file.name),
        type: meta.type || msg("unknown type"),
        text: !!meta.text,
      });
    } catch (e) {
      setPhase(ctrl.signal.aborted ? { kind: "idle" } : { kind: "error", message: vaultMessage(e) });
    }
  };

  if (!picked) {
    return (
      <Workbench>
        <FileDropZone accept="" onFiles={(f) => void pick(f[0])} title={msg("Choose an encrypted file")} formatsLabel={msg(".ktpv files · Decrypted on your device")} />
        <Notice>
          {rich(t("Opens files made with <a>Encrypt File</a> on this site (the <code>.ktpv</code> format). It can't open files from other programs such as 7-Zip, GPG or VeraCrypt."), {
            a: (c) => <Link href="/encrypt-file" className="font-bold underline">{c}</Link>,
            code: (c) => <code className="font-mono">{c}</code>,
          })}
        </Notice>
      </Workbench>
    );
  }

  const h = picked.header;
  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <FileCard file={picked.file} onClear={reset} note={h ? `KTPV v${h.version}` : t("not a KTPV file")} />
          {picked.error ? (
            <Notice tone="error">{t(picked.error)}</Notice>
          ) : (
            <>
              <Panel title={msg("Password")}>
                <PasswordFields idPrefix="dec-file" password={password} onPassword={setPassword} visible={visible} onVisible={setVisible} onEnter={run} />
              </Panel>
              <PrimaryButton onClick={run} disabled={!!blocker || working}>
                <FileKey2 size={18} /> {working ? t("Decrypting…") : t("Decrypt file")}
              </PrimaryButton>
            </>
          )}
        </div>

        <div className="min-w-0 space-y-3">
          <Panel title={msg("Result")}>
            {phase.kind === "idle" && (
              <p className="text-sm text-ink-soft">
                {h ? t("Enter the password and click Decrypt file. The original file comes back with its original name.") : t("Choose a different file.")}
              </p>
            )}
            {phase.kind === "working" && (
              <div className="space-y-3">
                <ProgressBar done={phase.done} total={phase.total} label={phase.done === 0 ? t("Checking password…") : t("Decrypting")} />
                <SecondaryButton onClick={() => abort.current?.abort()}>{t("Cancel")}</SecondaryButton>
              </div>
            )}
            {phase.kind === "error" && <Notice tone="error">{t(phase.message)}</Notice>}
            {phase.kind === "done" && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-ink">
                  {rich(t("Decrypted and verified: <f>file</f>"), { f: () => <span className="break-all font-mono">{phase.fileName}</span> })} · {bytes(phase.blob.size)} · {t(phase.type)}
                </p>
                {phase.text && (
                  <Notice>
                    {rich(t("This holds text from <a>Encrypt Text</a>; it's saved as a .txt file."), { a: (c) => <Link href="/encrypt-text" className="font-bold underline">{c}</Link> })}
                  </Notice>
                )}
                <div className="flex flex-wrap gap-2">
                  <DownloadButton primary data={phase.blob} fileName={phase.fileName} label={msg("Download file")} />
                  <SecondaryButton onClick={reset}>
                    <RotateCcw size={13} /> {t("Decrypt another")}
                  </SecondaryButton>
                </div>
              </div>
            )}
          </Panel>
          {h && (
            <Panel title={msg("File header")}>
              <dl className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px] text-ink-soft">
                <dt>{t("Format")}</dt>
                <dd>{t("KTPV version {version}", { version: String(h.version) })}</dd>
                <dt>{t("Cipher")}</dt>
                <dd>AES-256-GCM</dd>
                <dt>{t("Key derivation")}</dt>
                <dd>PBKDF2-SHA-256 × {num(h.iterations, 0)}</dd>
                <dt>{t("Chunk size")}</dt>
                <dd>{bytes(h.chunkSize)}</dd>
              </dl>
            </Panel>
          )}
          <LargeFileNotice size={picked.file.size} />
        </div>
      </div>
    </Workbench>
  );
}
