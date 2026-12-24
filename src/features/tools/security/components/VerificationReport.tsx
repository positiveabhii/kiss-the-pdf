"use client";

import { CheckCircle2, MinusCircle, ShieldCheck } from "lucide-react";

import type { Verification } from "../ops/qpdf-ops";
import { describePermissions, type Permissions } from "../ops/permissions";
import { describeMethod } from "../ops/qpdf-args";
import { SecretValue } from "./PasswordInput";
import { useT } from "@/i18n/client";
import { rich } from "@/i18n/rich";

export function PermissionTable({ permissions }: { permissions: Permissions }) {
  const t = useT();
  return (
    <ul className="divide-y divide-ink/10 border-2 border-ink rounded-md bg-white">
      {describePermissions(permissions).map((l) => (
        <li key={l.key} className="flex items-center gap-2 px-3 py-2 text-xs">
          {l.allowed ? (
            <CheckCircle2 size={14} className="shrink-0 text-emerald-600" />
          ) : (
            <MinusCircle size={14} className="shrink-0 text-ink-muted" />
          )}
          <span className="flex-1 text-ink-soft">{t(l.label)}</span>
          <span className={l.allowed ? "text-ink-muted" : "font-semibold text-ink"}>{t(l.value)}</span>
        </li>
      ))}
    </ul>
  );
}

/** What we read back from the written file — shown after every encryption. */
export function VerificationReport({
  v,
  generatedOwnerPassword,
  showPermissions = true,
}: {
  v: Verification;
  /** Shown so the user can keep it; it's not stored anywhere. */
  generatedOwnerPassword?: string;
  showPermissions?: boolean;
}) {
  const t = useT();
  return (
    <div className="space-y-4 max-w-xl">
      <div className="p-3 bg-white border-2 border-ink rounded-md space-y-1.5 text-xs text-ink-soft">
        <p className="flex items-center gap-1.5 font-semibold text-ink">
          <ShieldCheck size={14} className="text-emerald-600" /> {t("Checked by re-opening the new file")}
        </p>
        <p>
          {rich(t("Encryption: <b>{method}</b>", { method: t(describeMethod(v.method)) }), { b: (c) => <strong>{c}</strong> })}
          {v.revision !== null ? ` ${t("(security handler revision {revision})", { revision: String(v.revision) })}` : ""}
          {v.encryptMetadata ? "" : ` · ${t("document metadata left unencrypted")}`}
        </p>
        <p>
          {v.userPasswordOpens
            ? t("Opening it requires your password — it does not open without one.")
            : v.opensWithoutPassword
              ? t("Opens without a password; the restrictions below apply in compliant PDF readers.")
              : t("Requires a password to open.")}
        </p>
        {v.ownerPasswordOpens && <p>{t("The owner password unlocks it with full rights.")}</p>}
      </div>

      {generatedOwnerPassword && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {t("Generated owner password")}
          </p>
          <SecretValue value={generatedOwnerPassword} />
          <p className="text-[11px] text-ink-muted">
            {t("Created on this device and not stored anywhere. Save it if you may need to change the restrictions later — it can't be recovered.")}
          </p>
        </div>
      )}

      {showPermissions && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{t("Permissions in the file")}</p>
          <PermissionTable permissions={v.permissions} />
          <p className="text-[11px] text-ink-muted">
            {t("Permissions are honoured by compliant PDF readers; they are not cryptographic protection and some software ignores them.")}
          </p>
        </div>
      )}
    </div>
  );
}
