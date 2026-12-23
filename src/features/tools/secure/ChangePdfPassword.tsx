"use client";

import { useEffect, useState } from "react";
import Link from "@/i18n/link";
import { Loader2 } from "lucide-react";

import { SimplePdfTool, type LoadedPdf } from "@/features/tools/core/SimplePdfTool";
import { outputName } from "@/features/tools/core/pdf-io";
import { Checkbox, Field, Notice, OptionsPanel } from "@/features/tools/core/ui";
import { PasswordInput, StrengthMeter } from "@/features/tools/security/components/PasswordInput";
import { PermissionsEditor } from "@/features/tools/security/components/PermissionsEditor";
import { PermissionTable, VerificationReport } from "@/features/tools/security/components/VerificationReport";
import { ALL_ALLOWED, effectivePermissions, isAllAllowed, type Permissions } from "@/features/tools/security/ops/permissions";
import { generatePassword } from "@/features/tools/security/ops/passwords";
import { describeMethod } from "@/features/tools/security/ops/qpdf-args";
import { encryptPdf, inspectLock, unlockPdf, type LockState } from "@/features/tools/security/ops/qpdf-ops";
import { changeProblem } from "./change-password";

type Inspection = { bytes: Uint8Array; state: LockState | null; error: string | null };

/** Reads the file's current protection once per loaded file. */
function Inspector({ doc, onResult }: { doc: LoadedPdf; onResult: (r: Inspection) => void }) {
  const { bytes } = doc;
  useEffect(() => {
    let cancelled = false;
    inspectLock(bytes)
      .then((state) => !cancelled && onResult({ bytes, state, error: null }))
      .catch((e: unknown) => !cancelled && onResult({ bytes, state: null, error: e instanceof Error ? e.message : "Could not read this file's encryption." }));
    return () => {
      cancelled = true;
    };
  }, [bytes, onResult]);
  return null;
}

export default function ChangePdfPassword() {
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [restrict, setRestrict] = useState(false);
  const [permissions, setPermissions] = useState<Permissions>(ALL_ALLOWED);
  const [customOwner, setCustomOwner] = useState(false);
  const [owner, setOwner] = useState("");

  const ins = (doc: LoadedPdf) => (inspection?.bytes === doc.bytes ? inspection : null);

  // Start from the file's existing restrictions, so changing only the password keeps them.
  useEffect(() => {
    const p = inspection?.state && inspection.state.kind !== "not-encrypted" ? inspection.state.info.permissions : null;
    if (!p) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- seeding the editor from the file once it has been read
    setPermissions(p);
    setRestrict(!isAllAllowed(p));
  }, [inspection]);

  const reset = () => {
    setInspection(null);
    setCurrent("");
    setNext("");
    setConfirm("");
    setOwner("");
    setShow(false);
    setRestrict(false);
    setCustomOwner(false);
    setPermissions(ALL_ALLOWED);
  };

  return (
    <SimplePdfTool
      acceptEncrypted
      actionLabel="Change password"
      processingMessage="Re-encrypting…"
      onReset={reset}
      intro={
        <Notice>
          You need the current password. The PDF is decrypted and re-encrypted with AES-256 on this device by qpdf (WebAssembly); the file and passwords never leave your browser.
        </Notice>
      }
      validate={(doc) => {
        const i = ins(doc);
        if (!i) return "Checking the file…";
        if (i.error) return "This file's encryption couldn't be read.";
        return changeProblem({
          lock: i.state?.kind ?? "not-encrypted",
          current,
          next,
          confirm,
          owner: customOwner ? owner : null,
          restrictionsOnly: restrict && isAllAllowed(permissions),
        });
      }}
      options={(doc) => {
        const i = ins(doc);
        const state = i?.state;
        return (
          <>
            <Inspector doc={doc} onResult={setInspection} />
            {!i && (
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <Loader2 size={14} className="animate-spin" /> Checking how this PDF is protected…
              </div>
            )}
            {i?.error && <Notice tone="error">{i.error}</Notice>}
            {state?.kind === "not-encrypted" && (
              <Notice tone="warning">
                This PDF has no password yet. Use <Link href="/protect-pdf" className="font-bold underline">Protect PDF</Link> to add one.
              </Notice>
            )}

            {state && state.kind !== "not-encrypted" && (
              <>
                <OptionsPanel title="Current password">
                  {state.kind === "owner-only" ? (
                    <p className="text-sm text-ink-soft">
                      This PDF opens without a password and only carries restrictions ({describeMethod(state.info.method)}), so no current password is needed.
                    </p>
                  ) : (
                    <Field label="Current password" htmlFor="cpw-current" hint={`The open password or the owner password. Encryption now: ${describeMethod(state.info.method)}.`}>
                      <PasswordInput id="cpw-current" value={current} onChange={setCurrent} placeholder="Password that opens it today" autoFocus />
                    </Field>
                  )}
                </OptionsPanel>

                <OptionsPanel title="New password">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="New password" htmlFor="cpw-new">
                      <PasswordInput id="cpw-new" value={next} onChange={setNext} visible={show} onVisibleChange={setShow} placeholder="Choose a new password" />
                      <StrengthMeter password={next} />
                    </Field>
                    <Field label="Confirm new password" htmlFor="cpw-confirm">
                      <PasswordInput id="cpw-confirm" value={confirm} onChange={setConfirm} visible={show} onVisibleChange={setShow} placeholder="Type it again" />
                      {confirm && confirm !== next && <p className="text-[11px] text-red-600">Doesn&apos;t match yet.</p>}
                    </Field>
                  </div>
                  <Notice tone="warning">Nobody can recover a forgotten password, including us. Save the new one in your password manager.</Notice>
                </OptionsPanel>

                <OptionsPanel title="Restrictions">
                  {state.info.permissions && !isAllAllowed(state.info.permissions) && (
                    <details className="text-xs text-ink-soft">
                      <summary className="cursor-pointer font-semibold text-ink">Current restrictions</summary>
                      <div className="mt-2">
                        <PermissionTable permissions={state.info.permissions} />
                      </div>
                    </details>
                  )}
                  <Checkbox id="cpw-restrict" checked={restrict} onChange={setRestrict} label="Restrict what readers can do" />
                  {restrict && <PermissionsEditor value={permissions} onChange={setPermissions} />}
                  <div className="space-y-2 border-t border-ink/20 pt-3">
                    <Checkbox id="cpw-own-owner" checked={customOwner} onChange={setCustomOwner} label="Set my own owner password" />
                    {customOwner ? (
                      <PasswordInput id="cpw-owner" value={owner} onChange={setOwner} placeholder="Owner password (lifts restrictions)" />
                    ) : (
                      <p className="text-[11px] text-ink-muted">A strong random owner password is generated on this device{restrict ? " and shown once so you can keep it" : ""}.</p>
                    )}
                  </div>
                  <p className="text-[11px] text-ink-muted">Restrictions are honoured by compliant PDF readers; they are not enforced by encryption.</p>
                </OptionsPanel>
              </>
            )}
          </>
        );
      }}
      run={async ({ file, bytes }) => {
        const state = inspection?.bytes === bytes ? inspection.state : null;
        const plain = await unlockPdf(bytes, state?.kind === "owner-only" ? "" : current);
        const generated = customOwner ? undefined : generatePassword(24);
        const ownerPassword = customOwner ? owner : generated!;
        const { data, verification } = await encryptPdf(plain, {
          userPassword: next,
          ownerPassword,
          bits: 256,
          encryptMetadata: true,
          permissions: effectivePermissions(restrict ? permissions : ALL_ALLOWED),
        });
        const fileName = outputName(file, "new-password");
        return {
          kind: "report",
          title: "Password changed",
          summary: `${fileName} · AES-256 · verified to open with the new password`,
          content: <VerificationReport v={verification} generatedOwnerPassword={restrict ? generated : undefined} showPermissions={restrict} />,
          download: { data, fileName, label: "Download PDF" },
        };
      }}
    />
  );
}
