import * as Clipboard from "expo-clipboard";
import { useState } from "react";
import { View } from "react-native";
import { Copy } from "lucide-react-native";
import { outputName } from "@web/features/tools/core/pdf-io";
import { ALL_ALLOWED, describePermissions, isAllAllowed, type Permissions } from "@web/features/tools/security/ops/permissions";
import { repairPdf } from "@web/features/tools/security/ops/repair";
import { restrictPdf } from "@/lib/pdf-permissions";
import { decryptPdf } from "@/lib/pdf-security";
import { Button, Card, Field, Notice, Segmented, T, TextField, Toggle } from "@/ui/primitives";
import { pdfResult } from "../shared/output";
import { SimplePdfTool } from "../shared/pdf-input";

type Focus = "print" | "copy" | "edit" | "comment";

function initial(focus?: Focus): Permissions {
  switch (focus) {
    case "print":
      return { ...ALL_ALLOWED, print: "none" };
    case "copy":
      return { ...ALL_ALLOWED, extract: false };
    case "edit":
      return { ...ALL_ALLOWED, modifyOther: false, assemble: false };
    case "comment":
      return { ...ALL_ALLOWED, annotate: false };
    default:
      return ALL_ALLOWED;
  }
}

function Group({ which, value, set }: { which: Focus; value: Permissions; set: (p: Partial<Permissions>) => void }) {
  switch (which) {
    case "print":
      return (
        <View style={{ gap: 4 }}>
          <Segmented label="Printing" value={value.print} onChange={(print) => set({ print })} options={[{ value: "none", label: "Not allowed" }, { value: "low", label: "Low resolution" }, { value: "full", label: "Allowed" }]} />
          {value.print === "low" ? <T variant="small">Readers may print a degraded image of each page, not crisp text.</T> : null}
        </View>
      );
    case "copy":
      return <Toggle label="Allow copying text and images" checked={value.extract} onChange={(extract) => set({ extract })} />;
    case "edit":
      return (
        <>
          <Toggle label="Allow editing page content" checked={value.modifyOther} onChange={(modifyOther) => set({ modifyOther })} />
          <Toggle label="Allow inserting, rotating and deleting pages" checked={value.assemble} onChange={(assemble) => set({ assemble })} />
        </>
      );
    case "comment":
      return (
        <>
          <Toggle label="Allow comments and annotations" checked={value.annotate} onChange={(annotate) => set({ annotate })} />
          <Toggle
            label="Allow filling in form fields"
            hint={value.annotate ? "Always allowed when comments are (the PDF standard ties them together)." : undefined}
            checked={value.fillForms || value.annotate}
            onChange={(fillForms) => !value.annotate && set({ fillForms })}
          />
        </>
      );
  }
}

const ORDER: Focus[] = ["print", "copy", "edit", "comment"];

/** One screen behind PDF Permissions and the four presets: the preset's own setting starts restricted and comes first. */
function PermissionsTool({ focus }: { focus?: Focus }) {
  const [perms, setPerms] = useState<Permissions>(() => initial(focus));
  const [requireOpen, setRequireOpen] = useState(false);
  const [userPw, setUserPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [customOwner, setCustomOwner] = useState(false);
  const [ownerPw, setOwnerPw] = useState("");
  const [shown, setShown] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const set = (p: Partial<Permissions>) => setPerms((x) => ({ ...x, ...p }));
  const groups = focus ? [focus, ...ORDER.filter((g) => g !== focus)] : ORDER;
  const [showAll, setShowAll] = useState(!focus);

  const problem = (() => {
    if (requireOpen) {
      if (!userPw) return "Enter a password to open the PDF.";
      if (userPw !== confirm) return "The two passwords don't match.";
    }
    if (customOwner) {
      if (!ownerPw) return "Enter an owner password, or let the app generate one.";
      if (requireOpen && ownerPw === userPw) return "Use a different owner password from the open password.";
    }
    if (!requireOpen && isAllAllowed(perms)) return "Everything is still allowed. Restrict at least one permission.";
    return null;
  })();

  return (
    <View style={{ gap: 16 }}>
      <SimplePdfTool
        runLabel="Apply permissions"
        acceptEncrypted
        onLoaded={() => {
          setShown(null);
          setCopied(false);
        }}
        validate={(pdf) => (pdf.encrypted ? "This PDF already has a password or restrictions. Remove them first with Remove PDF Password, then come back." : problem)}
        options={() => (
          <>
            <Card>
              <T variant="heading">What readers may do</T>
              {(showAll ? groups : groups.slice(0, 1)).map((g) => (
                <Group key={g} which={g} value={perms} set={set} />
              ))}
              {!showAll ? <Button small kind="ghost" title="More permissions" onPress={() => setShowAll(true)} /> : null}
            </Card>
            <Card>
              <T variant="heading">Passwords</T>
              <Toggle label="Also require a password to open the PDF" checked={requireOpen} onChange={setRequireOpen} />
              {requireOpen ? (
                <>
                  <Field label="Open password">
                    <TextField value={userPw} onChangeText={setUserPw} secureTextEntry autoCapitalize="none" textContentType="newPassword" />
                  </Field>
                  <Field label="Type it again">
                    <TextField value={confirm} onChangeText={setConfirm} secureTextEntry autoCapitalize="none" textContentType="newPassword" />
                  </Field>
                </>
              ) : (
                <T variant="small">Anyone can open the PDF; the restrictions apply in PDF apps that honour them.</T>
              )}
              <Toggle label="Set my own owner password" checked={customOwner} onChange={setCustomOwner} />
              {customOwner ? (
                <Field label="Owner password" hint="Lifts the restrictions in PDF editors.">
                  <TextField value={ownerPw} onChangeText={setOwnerPw} secureTextEntry autoCapitalize="none" />
                </Field>
              ) : (
                <T variant="small">A strong random owner password is made on this phone and shown once, so you can save it.</T>
              )}
              <Notice tone="info">Permissions are honoured by most PDF apps but aren't enforced by encryption: some software ignores them. Encrypted with AES-256 on this phone.</Notice>
            </Card>
          </>
        )}
        run={async (pdf) => {
          const r = await restrictPdf(pdf.bytes, { permissions: perms, userPassword: requireOpen ? userPw : "", ownerPassword: customOwner ? ownerPw : "" });
          setShown(r.generated ? r.ownerPassword : null);
          setCopied(false);
          const lines = describePermissions(r.applied)
            .filter((l) => l.key !== "accessibility")
            .map((l) => `${l.label}: ${l.value}`)
            .join("\n");
          return pdfResult(
            outputName(pdf.file.name, "restricted"),
            r.data,
            `Checked in the saved file:\n${lines}${requireOpen ? "\nOpening needs the password." : ""}`,
            r.generated ? `Owner password (shown once, save it now): ${r.ownerPassword}` : undefined
          );
        }}
      />
      {shown ? (
        <Button
          kind="secondary"
          icon={Copy}
          title={copied ? "Owner password copied" : "Copy the owner password"}
          onPress={async () => {
            await Clipboard.setStringAsync(shown);
            setCopied(true);
          }}
        />
      ) : null}
    </View>
  );
}

export const PdfPermissions = () => <PermissionsTool />;
export const PrintingPermissions = () => <PermissionsTool focus="print" />;
export const CopyPermissions = () => <PermissionsTool focus="copy" />;
export const EditingPermissions = () => <PermissionsTool focus="edit" />;
export const CommentPermissions = () => <PermissionsTool focus="comment" />;

/* ------------------------------------------------------------- repair */

export function RepairPdf() {
  const [password, setPassword] = useState("");
  return (
    <SimplePdfTool
      runLabel="Repair PDF"
      acceptEncrypted
      validate={(pdf) => (pdf.encrypted && !password ? "This PDF is password-protected. Enter its password to repair it." : null)}
      options={(pdf) => (
        <Card>
          <T variant="small">
            Re-reads the whole file and writes a clean copy: rebuilds a broken cross-reference table, fixes wrong stream lengths and recovers files that were cut off. Parts that can't be read are left out, and the result says what was wrong.
          </T>
          {pdf.encrypted ? (
            <Field label="Password" hint="The repaired copy is saved without the password.">
              <TextField value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
            </Field>
          ) : null}
          <T variant="small">The website can also try qpdf and rebuild pages from images; those don't run on phones, so very badly damaged files may still need the website.</T>
        </Card>
      )}
      run={async (pdf) => {
        const input = pdf.encrypted ? await decryptPdf(pdf.bytes, password) : pdf.bytes;
        const r = await repairPdf(input);
        const name = outputName(pdf.file.name, "repaired");
        if (r.clean) return pdfResult(name, r.data, `No damage was found. This is a freshly rewritten copy${pdf.encrypted ? " without the password" : ""}; the original was already fine.`);
        return pdfResult(name, r.data, `Repaired. What was wrong:\n• ${r.issues.join("\n• ")}`, "Check the pages: anything that couldn't be read was left out.");
      }}
    />
  );
}
