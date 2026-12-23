"use client";

import Link from "@/i18n/link";
import { useState } from "react";
import { Eraser, LockKeyholeOpen, Sparkles } from "lucide-react";
import { Notice, PrimaryButton } from "@/features/tools/core/ui";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { PasswordFields, vaultMessage } from "./VaultUi";
import { decryptText } from "./vault";
import { SAMPLE_CIPHERTEXT, SAMPLE_PASSWORD } from "./vault-sample";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

const textClass =
  "kp-scroll h-full w-full resize-none bg-white p-3 text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none";

export default function DecryptText() {
  const t = useT();
  const [cipher, setCipher] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sample, setSample] = useState(false);

  const blocker = !cipher.trim() ? msg("Paste the encrypted text.") : !password ? msg("Enter the password.") : null;

  const run = async () => {
    if (blocker || busy) return;
    setBusy(true);
    setError(null);
    try {
      setOutput((await decryptText(cipher, password)).text);
    } catch (e) {
      setOutput(null);
      setError(vaultMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const edit = (fn: (v: string) => void) => (v: string) => {
    fn(v);
    setOutput(null);
    setError(null);
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-2">
      <div className="min-w-0 space-y-3">
        <Panel
          title={msg("Encrypted text")}
          bodyClassName="p-0"
          className="h-[clamp(180px,calc(100dvh-520px),360px)]"
          actions={
            <>
              <button
                type="button"
                onClick={() => {
                  edit(setCipher)(SAMPLE_CIPHERTEXT);
                  setSample(true);
                }}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft"
              >
                <Sparkles size={13} /> {t("Sample")}
              </button>
              <button type="button" onClick={() => edit(setCipher)("")} disabled={!cipher} aria-label={t("Clear encrypted text")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <textarea
            value={cipher}
            onChange={(e) => edit(setCipher)(e.target.value)}
            placeholder={t("Paste the Base64 block from Encrypt Text (it starts with S1RQV)…")}
            aria-label={t("Encrypted text")}
            spellCheck={false}
            className={`${textClass} break-all font-mono`}
          />
        </Panel>
        <Panel title={msg("Password")}>
          <div className="space-y-2">
            <PasswordFields idPrefix="dec-text" password={password} onPassword={edit(setPassword)} visible={visible} onVisible={setVisible} onEnter={run} />
            {sample && cipher === SAMPLE_CIPHERTEXT && (
              <p className="text-[11px] text-ink-muted">
                {rich(t("The sample's password is <code>password</code>"), { code: () => <code className="select-all font-mono font-bold text-ink">{SAMPLE_PASSWORD}</code> })}
              </p>
            )}
          </div>
        </Panel>
        <PrimaryButton onClick={run} disabled={!!blocker || busy}>
          <LockKeyholeOpen size={18} /> {busy ? t("Decrypting…") : t("Decrypt text")}
        </PrimaryButton>
        {blocker && <p className="text-center text-xs text-ink-muted">{t(blocker)}</p>}
      </div>

      <div className="min-w-0 space-y-3">
        <Panel
          title={msg("Decrypted message")}
          bodyClassName="p-0"
          className="h-[clamp(180px,calc(100dvh-520px),360px)]"
          actions={
            <>
              <DownloadButton data={output ?? ""} fileName="decrypted-message.txt" />
              <CopyButton text={output ?? ""} />
            </>
          }
        >
          <textarea readOnly value={output ?? ""} placeholder={t("The original message appears here.")} aria-label={t("Decrypted message")} className={textClass} />
        </Panel>
        {error && <Notice tone="error">{t(error)}</Notice>}
        {output !== null && !error && <Notice>{t("Verified: the message is exactly what was encrypted. Nothing was changed on the way.")}</Notice>}
        <Notice>
          {rich(t("Works with text from <a>Encrypt Text</a>. Line breaks or spaces added by email apps are ignored. Decryption happens in your browser; the password and message are never sent anywhere."), {
            a: (c) => <Link href="/encrypt-text" className="font-bold underline">{c}</Link>,
          })}
        </Notice>
      </div>
    </div>
  );
}
