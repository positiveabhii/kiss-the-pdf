"use client";

import Link from "@/i18n/link";
import { useState } from "react";
import { Eraser, LockKeyhole } from "lucide-react";
import { Notice, PrimaryButton } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { PasswordFields, ProtectsNotice, encryptBlocker, vaultMessage } from "./VaultUi";
import { encryptText } from "./vault";

const textClass =
  "kp-scroll h-full w-full resize-none bg-white p-3 text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none";

export default function EncryptText() {
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const blocker = !message ? "Type or paste a message." : encryptBlocker(password, confirm);

  const run = async () => {
    if (blocker || busy) return;
    setBusy(true);
    setError(null);
    try {
      setOutput(await encryptText(message, password));
    } catch (e) {
      setError(vaultMessage(e));
    } finally {
      setBusy(false);
    }
  };

  // Any edit makes the old ciphertext stale; clear it rather than show a mismatch.
  const edit = (fn: (v: string) => void) => (v: string) => {
    fn(v);
    setOutput("");
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-2">
      <div className="min-w-0 space-y-3">
        <Panel
          title="Message"
          bodyClassName="p-0"
          className="h-[clamp(180px,calc(100dvh-560px),340px)]"
          actions={
            <button type="button" onClick={() => edit(setMessage)("")} disabled={!message} aria-label="Clear message" className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
              <Eraser size={14} />
            </button>
          }
        >
          <textarea value={message} onChange={(e) => edit(setMessage)(e.target.value)} placeholder="Type or paste the text to encrypt…" aria-label="Message" spellCheck={false} className={textClass} />
        </Panel>
        <Panel title="Password">
          <PasswordFields idPrefix="enc-text" password={password} onPassword={edit(setPassword)} confirm={confirm} onConfirm={edit(setConfirm)} visible={visible} onVisible={setVisible} onEnter={run} />
        </Panel>
        <PrimaryButton onClick={run} disabled={!!blocker || busy}>
          <LockKeyhole size={18} /> {busy ? "Encrypting…" : "Encrypt text"}
        </PrimaryButton>
        {blocker && <p className="text-center text-xs text-ink-muted">{blocker}</p>}
      </div>

      <div className="min-w-0 space-y-3">
        <Panel
          title="Encrypted text (Base64)"
          bodyClassName="p-0"
          className="h-[clamp(180px,calc(100dvh-560px),340px)]"
          actions={
            <>
              <DownloadButton data={output} fileName="encrypted-message.txt" />
              <CopyButton text={output} />
            </>
          }
        >
          <textarea readOnly value={output} placeholder="The encrypted block appears here." aria-label="Encrypted text (Base64)" className={`${textClass} break-all font-mono`} />
        </Panel>
        {error && <Notice tone="error">{error}</Notice>}
        {output && (
          <Notice>
            Send this block any way you like: email, chat or a note. Share the password separately (in person or another app). The recipient opens it with{" "}
            <Link href="/decrypt-text" className="font-bold underline">Decrypt Text</Link>.
          </Notice>
        )}
        <ProtectsNotice />
      </div>
    </div>
  );
}
