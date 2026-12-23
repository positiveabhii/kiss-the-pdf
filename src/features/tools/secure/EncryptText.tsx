"use client";

import Link from "@/i18n/link";
import { useState } from "react";
import { Eraser, LockKeyhole } from "lucide-react";
import { Notice, PrimaryButton } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { PasswordFields, ProtectsNotice, encryptBlocker, vaultMessage } from "./VaultUi";
import { encryptText } from "./vault";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

const textClass =
  "kp-scroll h-full w-full resize-none bg-white p-3 text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none";

export default function EncryptText() {
  const t = useT();
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const blocker = !message ? msg("Type or paste a message.") : encryptBlocker(password, confirm);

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
          title={msg("Message")}
          bodyClassName="p-0"
          className="h-[clamp(180px,calc(100dvh-560px),340px)]"
          actions={
            <button type="button" onClick={() => edit(setMessage)("")} disabled={!message} aria-label={t("Clear message")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
              <Eraser size={14} />
            </button>
          }
        >
          <textarea value={message} onChange={(e) => edit(setMessage)(e.target.value)} placeholder={t("Type or paste the text to encrypt…")} aria-label={t("Message")} spellCheck={false} className={textClass} />
        </Panel>
        <Panel title={msg("Password")}>
          <PasswordFields idPrefix="enc-text" password={password} onPassword={edit(setPassword)} confirm={confirm} onConfirm={edit(setConfirm)} visible={visible} onVisible={setVisible} onEnter={run} />
        </Panel>
        <PrimaryButton onClick={run} disabled={!!blocker || busy}>
          <LockKeyhole size={18} /> {busy ? t("Encrypting…") : t("Encrypt text")}
        </PrimaryButton>
        {blocker && <p className="text-center text-xs text-ink-muted">{t(blocker)}</p>}
      </div>

      <div className="min-w-0 space-y-3">
        <Panel
          title={msg("Encrypted text (Base64)")}
          bodyClassName="p-0"
          className="h-[clamp(180px,calc(100dvh-560px),340px)]"
          actions={
            <>
              <DownloadButton data={output} fileName="encrypted-message.txt" />
              <CopyButton text={output} />
            </>
          }
        >
          <textarea readOnly value={output} placeholder={t("The encrypted block appears here.")} aria-label={t("Encrypted text (Base64)")} className={`${textClass} break-all font-mono`} />
        </Panel>
        {error && <Notice tone="error">{t(error)}</Notice>}
        {output && (
          <Notice>
            {rich(t("Send this block any way you like: email, chat or a note. Share the password separately (in person or another app). The recipient opens it with <a>Decrypt Text</a>."), {
              a: (c) => <Link href="/decrypt-text" className="font-bold underline">{c}</Link>,
            })}
          </Notice>
        )}
        <ProtectsNotice />
      </div>
    </div>
  );
}
