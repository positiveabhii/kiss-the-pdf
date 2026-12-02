"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FileLock2, RotateCcw } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Checkbox, Notice, PrimaryButton, SecondaryButton } from "@/features/tools/core/ui";
import { bytes } from "@/features/tools/kit/format";
import { DownloadButton, Panel, Workbench } from "@/features/tools/kit/ui";
import { FileCard, LargeFileNotice, PasswordFields, ProgressBar, ProtectsNotice, encryptBlocker, vaultMessage } from "./VaultUi";
import { DEFAULT_ITERATIONS, encryptBlob, encryptedFileName } from "./vault";

type Phase = { kind: "idle" } | { kind: "working"; done: number; total: number } | { kind: "done"; blob: Blob; fileName: string; ms: number } | { kind: "error"; message: string };

export default function EncryptFile() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [hideName, setHideName] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const blocker = !file ? "Choose a file." : encryptBlocker(password, confirm);
  const working = phase.kind === "working";

  const reset = () => {
    abort.current?.abort();
    setFile(null);
    setPassword("");
    setConfirm("");
    setPhase({ kind: "idle" });
  };

  const run = async () => {
    if (!file || blocker || working) return;
    const ctrl = new AbortController();
    abort.current = ctrl;
    setPhase({ kind: "working", done: 0, total: file.size });
    const t0 = performance.now();
    try {
      const blob = await encryptBlob(file, password, { name: file.name, type: file.type }, {
        signal: ctrl.signal,
        onProgress: (done, total) => setPhase({ kind: "working", done, total }),
      });
      setPhase({ kind: "done", blob, fileName: encryptedFileName(file.name, hideName), ms: performance.now() - t0 });
    } catch (e) {
      if (!ctrl.signal.aborted) setPhase({ kind: "error", message: vaultMessage(e) });
      else setPhase({ kind: "idle" });
    }
  };

  if (!file) {
    return (
      <Workbench>
        <FileDropZone accept="*/*" onFiles={(f) => setFile(f[0])} title="Choose a file to encrypt" formatsLabel="Any file type · Encrypted on your device" />
        <ProtectsNotice />
      </Workbench>
    );
  }

  return (
    <Workbench>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <FileCard file={file} onClear={reset} note={file.type || "unknown type"} />
          <Panel title="Password">
            <div className="space-y-3">
              <PasswordFields idPrefix="enc-file" password={password} onPassword={setPassword} confirm={confirm} onConfirm={setConfirm} visible={visible} onVisible={setVisible} onEnter={run} />
              <Checkbox id="enc-hide-name" checked={hideName} onChange={setHideName} label="Hide the file name (save as encrypted.ktpv)" />
              <p className="text-[11px] text-ink-muted">The original name is always stored inside the encrypted file and restored when you decrypt it.</p>
              <Notice tone="warning">There is no way to recover a forgotten password, not even for us. Store it in a password manager.</Notice>
            </div>
          </Panel>
          <PrimaryButton onClick={run} disabled={!!blocker || working}>
            <FileLock2 size={18} /> {working ? "Encrypting…" : "Encrypt file"}
          </PrimaryButton>
          {blocker && phase.kind === "idle" && <p className="text-center text-xs text-ink-muted">{blocker}</p>}
        </div>

        <div className="min-w-0 space-y-3">
          <Panel title="Result">
            {phase.kind === "idle" && (
              <p className="text-sm text-ink-soft">
                Set a password and click <strong>Encrypt file</strong>. You&apos;ll get a <code className="font-mono">.ktpv</code> file that only that password can open with{" "}
                <Link href="/decrypt-file" className="font-bold underline">Decrypt File</Link>.
              </p>
            )}
            {phase.kind === "working" && (
              <div className="space-y-3">
                <ProgressBar done={phase.done} total={phase.total} label={phase.done === 0 ? "Deriving key…" : "Encrypting"} />
                <SecondaryButton onClick={() => abort.current?.abort()}>Cancel</SecondaryButton>
              </div>
            )}
            {phase.kind === "error" && <Notice tone="error">{phase.message}</Notice>}
            {phase.kind === "done" && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-ink">
                  Encrypted <span className="break-all font-mono">{phase.fileName}</span> · {bytes(phase.blob.size)} · {(phase.ms / 1000).toFixed(1)} s
                </p>
                <div className="flex flex-wrap gap-2">
                  <DownloadButton primary data={phase.blob} fileName={phase.fileName} label="Download encrypted file" />
                  <SecondaryButton onClick={reset}>
                    <RotateCcw size={13} /> Encrypt another
                  </SecondaryButton>
                </div>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px] text-ink-soft">
                  <dt>Cipher</dt>
                  <dd>AES-256-GCM, 4 MB chunks</dd>
                  <dt>Key derivation</dt>
                  <dd>PBKDF2-SHA-256 × {DEFAULT_ITERATIONS.toLocaleString("en-US")}</dd>
                  <dt>Salt / nonce</dt>
                  <dd>Random, 16 / 12 bytes</dd>
                </dl>
              </div>
            )}
          </Panel>
          <LargeFileNotice size={file.size} />
          <ProtectsNotice />
        </div>
      </div>
    </Workbench>
  );
}
