import { useState } from "react";
import { View } from "react-native";
import { Eye, EyeOff } from "lucide-react-native";
import { strengthLabel } from "@web/features/tools/secure/random";
import { estimate } from "@web/features/tools/secure/strength";
import { VaultError } from "@web/features/tools/secure/vault";
import { errorMessage, formatBytes, pickDocuments, type PickedFile } from "@/lib/files";
import { useTheme } from "@/theme/theme";
import { Field, IconButton, Notice, Row, T, TextField } from "@/ui/primitives";

/** Shared pieces of the privacy tools (mobile versions of the website's VaultUi.tsx). */

/** Any file from Files / Drive, copied into the app cache by the picker. */
export async function pickAnyFile(multiple = false): Promise<PickedFile[]> {
  return pickDocuments({ types: ["*/*"], multiple });
}

function PasswordInput({ value, onChange, visible, onVisible, placeholder, label }: { value: string; onChange: (v: string) => void; visible: boolean; onVisible: (v: boolean) => void; placeholder: string; label: string }) {
  return (
    <Row>
      <View style={{ flex: 1 }}>
        <TextField
          value={value}
          onChangeText={onChange}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoComplete="off"
          textContentType="none"
          importantForAutofill="no"
          placeholder={placeholder}
          accessibilityLabel={label}
        />
      </View>
      <IconButton icon={visible ? EyeOff : Eye} label={visible ? "Hide password" : "Show password"} onPress={() => onVisible(!visible)} />
    </Row>
  );
}

export function PasswordFields({
  password,
  onPassword,
  confirm,
  onConfirm,
}: {
  password: string;
  onPassword: (v: string) => void;
  /** Pass confirm/onConfirm to show a confirm field and a strength hint (encrypting). */
  confirm?: string;
  onConfirm?: (v: string) => void;
}) {
  const c = useTheme();
  const [visible, setVisible] = useState(false);
  const encrypting = onConfirm !== undefined;
  const s = password ? strengthLabel(estimate(password).bits) : null;
  return (
    <View style={{ gap: 12 }}>
      <Field label="Password">
        <PasswordInput label="Password" value={password} onChange={onPassword} visible={visible} onVisible={setVisible} placeholder={encrypting ? "Choose a strong password" : "The password used to encrypt"} />
        {encrypting && s ? (
          <T variant="small" accessibilityLiveRegion="polite">
            Strength: {s.label}. A fast offline attack would guess it {s.crack}.
          </T>
        ) : null}
      </Field>
      {encrypting ? (
        <Field label="Confirm password">
          <PasswordInput label="Confirm password" value={confirm ?? ""} onChange={onConfirm} visible={visible} onVisible={setVisible} placeholder="Type it again" />
          {confirm && confirm !== password ? (
            <T variant="small" color={c.danger}>
              Doesn&apos;t match yet.
            </T>
          ) : null}
        </Field>
      ) : null}
    </View>
  );
}

/** Why the encrypt button is disabled, or null. */
export function encryptBlocker(password: string, confirm: string): string | null {
  if (!password) return "Enter a password.";
  if (password !== confirm) return "The two passwords don't match.";
  return null;
}

export function ProgressBar({ done, total, label }: { done: number; total: number; label: string }) {
  const c = useTheme();
  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  return (
    <View style={{ gap: 6 }} accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: pct }}>
      <Row style={{ justifyContent: "space-between" }}>
        <T variant="label">{label}</T>
        <T variant="small">
          {total > 0 ? `${formatBytes(done)} / ${formatBytes(total)} · ` : ""}
          {pct}%
        </T>
      </Row>
      <View style={{ height: 12, borderRadius: 999, borderWidth: 2, borderColor: c.border, backgroundColor: c.surface, overflow: "hidden" }}>
        <View style={{ height: "100%", width: `${pct}%`, backgroundColor: c.accent }} />
      </View>
    </View>
  );
}

/** A message for any error thrown by the vault functions. */
export function vaultMessage(e: unknown): string {
  if (e instanceof VaultError) return e.message;
  return errorMessage(e);
}

export const KEY_NOTE = "Turning the password into a key takes 600,000 rounds of PBKDF2 on purpose, so guessing is slow for attackers too. On a phone this can take several seconds.";

export function ProtectsNotice() {
  return (
    <Notice title="What this protects, and what it doesn't">
      <T variant="small">
        • AES-256-GCM with a key derived from your password (PBKDF2-SHA-256, 600,000 rounds). Contents and file name are hidden; any change is detected.{"\n"}• The overall size is still visible, and a weak
        password can be guessed offline. Use a long passphrase.{"\n"}• There is no recovery. Forget the password and the data is gone for good.{"\n"}• Files made here open on kissthepdf.space (Decrypt
        File / Decrypt Text) and the other way round.
      </T>
    </Notice>
  );
}
