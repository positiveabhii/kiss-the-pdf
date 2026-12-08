import { useState } from "react";
import { outputName } from "@web/features/tools/core/pdf-io";
import { changePassword, decryptPdf, encryptPdf, type ProtectOptions } from "@/lib/pdf-security";
import { Card, Field, Notice, T, TextField, Toggle } from "@/ui/primitives";
import { pdfResult } from "../shared/output";
import { SimplePdfTool } from "../shared/pdf-input";

function PasswordField({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  return (
    <Field label={label} hint={hint}>
      <TextField value={value} onChangeText={onChange} secureTextEntry autoCapitalize="none" autoCorrect={false} textContentType="newPassword" />
    </Field>
  );
}

function useProtectOptions() {
  const [userPassword, setUser] = useState("");
  const [confirm, setConfirm] = useState("");
  const [ownerPassword, setOwner] = useState("");
  const [allowPrinting, setPrint] = useState(true);
  const [allowCopying, setCopy] = useState(true);
  const [allowEditing, setEdit] = useState(false);
  const options: ProtectOptions = { userPassword, ownerPassword, allowPrinting, allowCopying, allowEditing };
  const problem = !userPassword ? "Enter a password." : userPassword !== confirm ? "The two passwords don't match." : null;
  const form = (
    <>
      <PasswordField label="Password to open" value={userPassword} onChange={setUser} />
      <PasswordField label="Type it again" value={confirm} onChange={setConfirm} />
      <PasswordField label="Owner password (optional)" value={ownerPassword} onChange={setOwner} hint="Needed to change the permissions below. Blank = same as the open password." />
      <Toggle label="Allow printing" checked={allowPrinting} onChange={setPrint} />
      <Toggle label="Allow copying text" checked={allowCopying} onChange={setCopy} />
      <Toggle label="Allow editing and form filling" checked={allowEditing} onChange={setEdit} />
      <T variant="small">Encrypted with AES-256. Permissions are honoured by most PDF apps but aren't a hard lock; the open password is the real protection. If you forget it, nobody can recover the file.</T>
    </>
  );
  return { options, problem, form };
}

export function ProtectPdf() {
  const p = useProtectOptions();
  return (
    <SimplePdfTool
      runLabel="Protect PDF"
      validate={() => p.problem}
      options={(pdf) => (pdf.encrypted ? <Notice tone="warning">This PDF already has a password. Use Change PDF Password instead.</Notice> : <Card>{p.form}</Card>)}
      acceptEncrypted
      run={async (pdf) => pdfResult(outputName(pdf.file.name, "protected"), await encryptPdf(pdf.bytes, p.options), "Protected with AES-256. Keep the password somewhere safe.")}
    />
  );
}

export function RemovePdfPassword() {
  const [password, setPassword] = useState("");
  return (
    <SimplePdfTool
      runLabel="Remove password"
      acceptEncrypted
      validate={(pdf) => (!pdf.encrypted ? "This PDF isn't password-protected, so there's nothing to remove." : !password ? "Enter the PDF's current password." : null)}
      options={(pdf) =>
        pdf.encrypted ? (
          <Card>
            <Field label="Current password" hint="You need the password. This removes protection you're allowed to remove; it doesn't crack passwords.">
              <TextField value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} />
            </Field>
          </Card>
        ) : null
      }
      run={async (pdf) => pdfResult(outputName(pdf.file.name, "unlocked"), await decryptPdf(pdf.bytes, password), "The password is removed. Anyone with this copy can open it.")}
    />
  );
}

export function ChangePdfPassword() {
  const [current, setCurrent] = useState("");
  const p = useProtectOptions();
  return (
    <SimplePdfTool
      runLabel="Change password"
      acceptEncrypted
      validate={(pdf) => (!pdf.encrypted ? "This PDF has no password yet. Use Protect PDF to add one." : !current ? "Enter the current password." : p.problem)}
      options={(pdf) =>
        pdf.encrypted ? (
          <Card>
            <Field label="Current password">
              <TextField value={current} onChangeText={setCurrent} secureTextEntry autoCapitalize="none" autoCorrect={false} />
            </Field>
            <T variant="bodyBold">New password</T>
            {p.form}
          </Card>
        ) : null
      }
      run={async (pdf) => pdfResult(outputName(pdf.file.name, "new-password"), await changePassword(pdf.bytes, current, p.options), "The password is changed (AES-256).")}
    />
  );
}
