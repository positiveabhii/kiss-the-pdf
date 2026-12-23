"use client";

import { File as FileIcon, X } from "lucide-react";
import { Field, Notice } from "@/features/tools/core/ui";
import { bytes } from "@/features/tools/kit/format";
import { PasswordInput, StrengthMeter } from "@/features/tools/security/components/PasswordInput";
import { VaultError } from "./vault";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Shared pieces of the Encrypt/Decrypt File and Text tools. */

export function PasswordFields({
  idPrefix,
  password,
  onPassword,
  confirm,
  onConfirm,
  visible,
  onVisible,
  onEnter,
}: {
  idPrefix: string;
  password: string;
  onPassword: (v: string) => void;
  /** Pass confirm/onConfirm to show a confirm field and a strength hint (encrypting). */
  confirm?: string;
  onConfirm?: (v: string) => void;
  visible: boolean;
  onVisible: (v: boolean) => void;
  onEnter?: () => void;
}) {
  const encrypting = onConfirm !== undefined;
  const t = useT();
  return (
    <div className="space-y-3">
      <Field label={msg("Password")} htmlFor={`${idPrefix}-pw`}>
        <PasswordInput
          id={`${idPrefix}-pw`}
          value={password}
          onChange={onPassword}
          visible={visible}
          onVisibleChange={onVisible}
          placeholder={encrypting ? msg("Choose a strong password") : msg("The password used to encrypt")}
          onEnter={encrypting ? undefined : onEnter}
        />
        {encrypting && <StrengthMeter password={password} />}
      </Field>
      {encrypting && (
        <Field label={msg("Confirm password")} htmlFor={`${idPrefix}-pw2`}>
          <PasswordInput id={`${idPrefix}-pw2`} value={confirm ?? ""} onChange={onConfirm} visible={visible} onVisibleChange={onVisible} placeholder={msg("Type it again")} onEnter={onEnter} />
          {confirm && confirm !== password && <p className="text-[11px] font-semibold text-coral">{t("Doesn't match yet.")}</p>}
        </Field>
      )}
    </div>
  );
}

/** Why the encrypt button is disabled, or null. */
export function encryptBlocker(password: string, confirm: string): string | null {
  if (!password) return msg("Enter a password.");
  if (password !== confirm) return msg("The two passwords don't match.");
  return null;
}

export function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  return (
    <div className="space-y-1.5" aria-live="polite">
      <div className="flex justify-between font-mono text-[11px] font-bold uppercase tracking-wider text-ink-soft">
        <span>{label}</span>
        <span>
          {total > 0 ? `${bytes(done)} / ${bytes(total)} · ` : ""}
          {pct}%
        </span>
      </div>
      <div className="h-3 overflow-hidden rounded-full border-2 border-ink bg-cream" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label}>
        <div className="h-full bg-violet transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function FileCard({ file, onClear, note }: { file: File; onClear: () => void; note?: React.ReactNode }) {
  const t = useT();
  return (
    <div className="flex items-center gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
      <span className="kp-tile h-10 w-10 shrink-0 bg-butter">
        <FileIcon size={18} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-sm font-bold text-ink" title={file.name}>
          {file.name}
        </p>
        <p className="font-mono text-[11px] text-ink-muted">
          {bytes(file.size)}
          {note ? <> · {note}</> : null}
        </p>
      </div>
      <button type="button" onClick={onClear} aria-label={t("Choose a different file")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
        <X size={16} />
      </button>
    </div>
  );
}

/** A message for any error thrown by the vault functions. */
export function vaultMessage(e: unknown): string {
  if (e instanceof VaultError) return e.message;
  if (e instanceof DOMException && e.name === "NotReadableError") return msg("The browser couldn't read the file. It may have been moved or deleted since you chose it.");
  if (e instanceof RangeError || (e instanceof DOMException && e.name === "QuotaExceededError")) {
    return msg("Your device ran out of memory for a file this large. Close other tabs and try again, or split the file first.");
  }
  return e instanceof Error ? e.message : String(e);
}

/** Above this size a browser tab may run short of memory holding the result. */
export const LARGE_FILE = 2 * 1024 ** 3;

export function LargeFileNotice({ size }: { size: number }) {
  const t = useT();
  if (size < LARGE_FILE) return null;
  return (
    <Notice tone="warning">
      {t("This file is {size}. It is processed in 4 MB pieces, but the browser keeps the finished result in memory until you save it, so very large files may fail on devices with little RAM. Desktop Chrome, Edge and Firefox usually manage several gigabytes.", { size: bytes(size) })}
    </Notice>
  );
}

export function ProtectsNotice() {
  const t = useT();
  return (
    <Notice>
      <p className="font-bold">{t("What this protects, and what it doesn't")}</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-4">
        <li>{t("AES-256-GCM with a key derived from your password (PBKDF2-SHA-256, 600,000 rounds). Contents and file name are hidden; any change is detected.")}</li>
        <li>{t("The overall size is still visible, and a weak password can be guessed offline. Use a long passphrase.")}</li>
        <li>{t("There is no recovery. Forget the password and the data is gone for good.")}</li>
        <li>{t("It doesn't protect against malware or someone watching your screen while you type.")}</li>
      </ul>
    </Notice>
  );
}
