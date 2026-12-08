import { CameraView, scanFromURLAsync, useCameraPermissions, type BarcodeScanningResult } from "expo-camera";
import * as SecureStore from "expo-secure-store";
import QRCode from "qrcode";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { Images, RefreshCw, ScanLine, Trash2 } from "lucide-react-native";
import { encodeKey, encodedLength, randomBytes, type KeyEncoding } from "@web/features/tools/secure/generators";
import { strengthLabel } from "@web/features/tools/secure/random";
import { base32Encode, buildOtpauth, parseSecretInput, timeStep, totp, type OtpAlgorithm, type OtpConfig } from "@web/features/tools/secure/totp";
import { qrSvg } from "@web/features/tools/everyday/qr-core";
import { CopyButton, ShareTextButton } from "@/kit/results";
import { errorMessage, pickImages } from "@/lib/files";
import { LabeledStepper } from "@/tools/misc/LabeledStepper";
import { useTheme } from "@/theme/theme";
import { Button, Card, Field, Notice, Row, Segmented, T, TextField, Toggle } from "@/ui/primitives";
import { INDEX_KEY, accountKey, accountTitle, parseIndex, restoreAccount, serializeIndex, spaced, storedUri, type SavedAccount } from "./totp-accounts";

/*
 * TOTP Generator and Secret Key Generator: mobile screens for
 * kissthepdf-web/src/features/tools/secure/{TotpGenerator,SecretKeyGenerator}.tsx.
 * Codes use the website's totp.ts (RFC 6238, HMAC from @noble/hashes). Secrets stay on the phone;
 * they are saved only if the person turns on "Remember", in expo-secure-store.
 */

const ALG_OPTIONS: { value: OtpAlgorithm; label: string }[] = [
  { value: "SHA-1", label: "SHA-1" },
  { value: "SHA-256", label: "SHA-256" },
  { value: "SHA-512", label: "SHA-512" },
];
const STORE_OPTS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

/** Current time in ms, every 250 ms. */
function useClock(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** Previous, current and next code for a config; recomputed when the time step changes. */
function useCodes(c: Pick<OtpConfig, "secret" | "algorithm" | "digits" | "period"> | null, now: number) {
  const step = c ? timeStep(now / 1000, c.period) : 0;
  const [codes, setCodes] = useState<{ step: number; of: unknown; prev: string; cur: string; next: string } | null>(null);
  useEffect(() => {
    if (!c) return;
    let live = true;
    const at = (s: number) => totp(c.secret, s * c.period, c.algorithm, c.digits, c.period);
    Promise.all([at(step - 1), at(step), at(step + 1)])
      .then(([prev, cur, next]) => {
        if (live) setCodes({ step, of: c, prev, cur, next });
      })
      .catch(() => {
        if (live) setCodes(null);
      });
    return () => {
      live = false;
    };
  }, [c, step]);
  const remaining = c ? c.period - ((now / 1000) % c.period) : 0;
  // Only show codes computed for this exact config and time step.
  return { codes: c && codes?.step === step && codes.of === c ? codes : null, remaining };
}

function CodeCard({ title, config, now, onDelete }: { title?: string; config: OtpConfig; now: number; onDelete?: () => void }) {
  const c = useTheme();
  const { codes, remaining } = useCodes(config, now);
  const urgent = remaining <= 5;
  const secs = Math.ceil(remaining);
  return (
    <Card>
      {title ? (
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="bodyBold" style={{ flex: 1 }} numberOfLines={2}>
            {title}
          </T>
          {onDelete ? <Button small kind="ghost" icon={Trash2} title="Forget" accessibilityLabel={`Forget ${title}`} onPress={onDelete} /> : null}
        </Row>
      ) : null}
      <Row style={{ justifyContent: "space-between" }}>
        <T variant="display" selectable accessibilityLabel={codes ? `Code ${codes.cur.split("").join(" ")}` : "Code loading"} style={{ fontFamily: "Menlo", letterSpacing: 2 }}>
          {codes ? spaced(codes.cur) : "··· ···"}
        </T>
        <View
          accessibilityRole="timer"
          accessibilityLabel={`${secs} seconds left`}
          style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 4, borderColor: urgent ? c.danger : c.accent, alignItems: "center", justifyContent: "center" }}
        >
          <T variant="bodyBold">{secs}s</T>
        </View>
      </Row>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: c.borderSubtle, overflow: "hidden" }}>
        <View style={{ height: 6, width: `${(remaining / config.period) * 100}%`, backgroundColor: urgent ? c.danger : c.accent }} />
      </View>
      {codes ? (
        <>
          <T variant="small">
            Previous {spaced(codes.prev)} · Next {spaced(codes.next)}
          </T>
          <CopyButton text={codes.cur} label="Copy code" />
        </>
      ) : null}
    </Card>
  );
}

/** Camera / photo QR scan for otpauth:// links. */
function OtpScanner({ onData }: { onData: (text: string) => void }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const start = async () => {
    setErr(null);
    if (!permission?.granted) {
      const p = await requestPermission();
      if (!p.granted) {
        setErr("Camera access is off for KissThePDF. Turn it on in Settings, or scan the code from a screenshot instead.");
        return;
      }
    }
    setScanning(true);
  };
  const onScan = (r: BarcodeScanningResult) => {
    if (!scanning) return;
    setScanning(false);
    onData(r.data);
  };
  const fromPhoto = async () => {
    setErr(null);
    try {
      const [img] = await pickImages({ multiple: false });
      if (!img) return;
      const found = await scanFromURLAsync(img.uri, ["qr"]);
      if (!found.length) throw new Error("No QR code found in that image.");
      onData(found[0].data);
    } catch (e) {
      setErr(errorMessage(e));
    }
  };
  return (
    <View style={{ gap: 8 }}>
      {scanning ? (
        <>
          <View style={{ height: 300, borderRadius: 16, overflow: "hidden", backgroundColor: "#000" }}>
            <CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ["qr"] }} onBarcodeScanned={onScan} />
          </View>
          <Button kind="secondary" small title="Stop scanning" onPress={() => setScanning(false)} />
        </>
      ) : (
        <Row wrap>
          <Button small icon={ScanLine} title="Scan setup QR" onPress={start} />
          <Button small kind="secondary" icon={Images} title="From screenshot" onPress={fromPhoto} />
        </Row>
      )}
      {err ? <Notice tone="warning">{err}</Notice> : null}
    </View>
  );
}

async function readAccounts(): Promise<SavedAccount[]> {
  const ids = parseIndex(await SecureStore.getItemAsync(INDEX_KEY, STORE_OPTS));
  const list: SavedAccount[] = [];
  for (const id of ids) {
    const acc = restoreAccount(id, await SecureStore.getItemAsync(accountKey(id), STORE_OPTS));
    if (acc) list.push(acc);
  }
  return list;
}

/** Saved accounts in SecureStore. */
function useSavedAccounts() {
  const [accounts, setAccounts] = useState<SavedAccount[]>([]);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(
    () =>
      readAccounts().then(setAccounts, (e: unknown) => {
        setError(`Couldn't read saved accounts: ${errorMessage(e)}`);
      }),
    []
  );
  useEffect(() => {
    let live = true;
    readAccounts().then(
      (list) => {
        if (live) setAccounts(list);
      },
      (e: unknown) => {
        if (live) setError(`Couldn't read saved accounts: ${errorMessage(e)}`);
      }
    );
    return () => {
      live = false;
    };
  }, []);
  const save = async (config: OtpConfig) => {
    const id = `a${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
    await SecureStore.setItemAsync(accountKey(id), storedUri(config), STORE_OPTS);
    const ids = parseIndex(await SecureStore.getItemAsync(INDEX_KEY, STORE_OPTS));
    await SecureStore.setItemAsync(INDEX_KEY, serializeIndex([...ids, id]), STORE_OPTS);
    await load();
  };
  const remove = async (id: string) => {
    await SecureStore.deleteItemAsync(accountKey(id), STORE_OPTS);
    const ids = parseIndex(await SecureStore.getItemAsync(INDEX_KEY, STORE_OPTS)).filter((x) => x !== id);
    await SecureStore.setItemAsync(INDEX_KEY, serializeIndex(ids), STORE_OPTS);
    await load();
  };
  return { accounts, error, save, remove };
}

/* ----------------------------------------------------------------- TOTP */

export function TotpGenerator() {
  const [mode, setMode] = useState<"use" | "create">("use");
  const now = useClock();
  const store = useSavedAccounts();

  // "Use" mode
  const [input, setInput] = useState("");
  const [algorithm, setAlgorithm] = useState<OtpAlgorithm>("SHA-1");
  const [digits, setDigits] = useState(6);
  const [period, setPeriod] = useState(30);
  const [remember, setRemember] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const parsed = useMemo(() => {
    if (!input.trim()) return null;
    try {
      const r = parseSecretInput(input);
      const config: OtpConfig = r.fromUri ?? { secret: r.secret, algorithm, digits, period };
      return { config, fromUri: !!r.fromUri, error: null };
    } catch (e) {
      return { config: null, fromUri: false, error: errorMessage(e) };
    }
  }, [input, algorithm, digits, period]);

  // "Create" mode
  const [created, setCreated] = useState<Uint8Array>(() => crypto.getRandomValues(new Uint8Array(20)));
  const [issuer, setIssuer] = useState("");
  const [account, setAccount] = useState("");
  const createdConfig = useMemo<OtpConfig>(() => ({ secret: created, algorithm, digits, period, issuer: issuer.trim() || undefined, account: account.trim() || undefined }), [created, algorithm, digits, period, issuer, account]);
  const createdUri = buildOtpauth(createdConfig);
  const qr = useMemo(() => {
    try {
      const q = QRCode.create(createdUri, { errorCorrectionLevel: "M" });
      return qrSvg(q.modules.size, (r, c) => !!q.modules.get(r, c), { dark: "#000000", light: "#FFFFFF", margin: 4, shape: "square", logoFraction: 0 });
    } catch {
      return "";
    }
  }, [createdUri]);

  const saveCurrent = async () => {
    if (!parsed?.config) return;
    setSaveMsg(null);
    try {
      await store.save(parsed.config);
      setSaveMsg("Saved on this phone. It shows under Saved accounts.");
      setInput("");
      setRemember(false);
    } catch (e) {
      setSaveMsg(`Couldn't save: ${errorMessage(e)}`);
    }
  };

  const settings = (locked: boolean) => (
    <>
      <Segmented label="Algorithm" value={algorithm} onChange={setAlgorithm} options={ALG_OPTIONS} />
      <Segmented
        label="Digits"
        value={digits}
        onChange={setDigits}
        options={[6, 7, 8].map((d) => ({ value: d, label: String(d) }))}
      />
      <LabeledStepper label="Period (seconds)" value={period} onChange={setPeriod} min={10} max={120} />
      {locked ? <T variant="small">These apply to a bare secret. A setup link sets its own.</T> : null}
    </>
  );

  return (
    <View style={{ gap: 16 }}>
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: "use", label: "Get codes" },
          { value: "create", label: "Create a secret" },
        ]}
      />
      {mode === "use" ? (
        <>
          <Card>
            <Field label="Secret or otpauth:// link" hint="The Base32 key a site shows under “can't scan the code?”, or the setup QR code.">
              <TextField mono value={input} onChangeText={setInput} autoCapitalize="characters" secureTextEntry={false} placeholder="JBSWY3DPEHPK3PXP" />
            </Field>
            <OtpScanner onData={setInput} />
            {parsed?.error ? <Notice tone="warning">{parsed.error}</Notice> : null}
            {settings(true)}
          </Card>
          {parsed?.config ? (
            <>
              <CodeCard title={parsed.fromUri ? accountTitle(parsed.config) : undefined} config={parsed.config} now={now} />
              <Card>
                <Toggle
                  label="Remember this account on this phone"
                  hint="Off by default. Saved in the phone's secure storage (Keychain / Keystore), never synced or uploaded. Anyone who can unlock this phone can see the codes."
                  checked={remember}
                  onChange={setRemember}
                />
                {remember ? <Button title="Save account" onPress={saveCurrent} /> : null}
              </Card>
            </>
          ) : null}
          {saveMsg ? <Notice tone={saveMsg.startsWith("Saved") ? "success" : "error"}>{saveMsg}</Notice> : null}
          {store.error ? <Notice tone="error">{store.error}</Notice> : null}
          {store.accounts.length ? <T variant="label">Saved accounts</T> : null}
          {store.accounts.map((a) => (
            <CodeCard
              key={a.id}
              title={accountTitle(a.config)}
              config={a.config}
              now={now}
              onDelete={() =>
                Alert.alert("Forget this account?", "Its secret is deleted from this phone. Make sure you can still sign in another way (backup codes or another authenticator).", [
                  { text: "Cancel", style: "cancel" },
                  { text: "Forget", style: "destructive", onPress: () => void store.remove(a.id) },
                ])
              }
            />
          ))}
        </>
      ) : (
        <>
          <Card>
            <Field label="Service (issuer)">
              <TextField value={issuer} onChangeText={setIssuer} placeholder="My App" />
            </Field>
            <Field label="Account">
              <TextField value={account} onChangeText={setAccount} autoCapitalize="none" placeholder="you@example.com" />
            </Field>
            {settings(false)}
            <Button small kind="secondary" icon={RefreshCw} title="New secret" onPress={() => setCreated(crypto.getRandomValues(new Uint8Array(20)))} />
          </Card>
          <Card>
            <T variant="label">Secret (Base32, 160 bits)</T>
            <T selectable variant="mono">
              {base32Encode(created)}
            </T>
            <CopyButton text={base32Encode(created)} label="Copy secret" />
            {qr ? (
              <View accessible accessibilityLabel="QR code with the otpauth setup link" style={{ alignItems: "center", backgroundColor: "#FFFFFF", padding: 8, borderRadius: 8 }}>
                <SvgXml xml={qr} width={220} height={220} />
              </View>
            ) : null}
            <T variant="label">Setup link</T>
            <T selectable variant="mono">
              {createdUri}
            </T>
            <Row wrap>
              <CopyButton text={createdUri} label="Copy link" />
              <ShareTextButton text={createdUri} fileName="otpauth.txt" />
            </Row>
          </Card>
          <CodeCard title="Codes for this secret" config={createdConfig} now={now} />
        </>
      )}
      <Notice>Codes are computed on this phone (RFC 6238), so the clock must be right: set the date and time to automatic. Nothing is sent anywhere.</Notice>
    </View>
  );
}

/* ----------------------------------------------------------------- Secret key */

const SIZES = [128, 192, 256, 384, 512, 1024] as const;
const ENCODINGS: { value: KeyEncoding; label: string }[] = [
  { value: "hex", label: "Hex" },
  { value: "base64", label: "Base64" },
  { value: "base64url", label: "Base64url" },
];

export function SecretKeyGenerator() {
  const [bits, setBits] = useState<number>(256);
  const [enc, setEnc] = useState<KeyEncoding>("hex");
  const [env, setEnv] = useState(false);
  const [varName, setVarName] = useState("SECRET_KEY");
  const [count, setCount] = useState(5);
  const [seed, setSeed] = useState(0);
  const name = varName.trim().replace(/[^A-Za-z0-9_]/g, "_") || "SECRET_KEY";
  const keys = useMemo(
    () => Array.from({ length: count }, () => (env ? `${name}=` : "") + encodeKey(randomBytes(bits / 8), enc)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [bits, enc, env, name, count, seed]
  );
  const s = strengthLabel(bits);
  const all = keys.join("\n");
  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Segmented label="Key size" value={bits} onChange={setBits} options={SIZES.map((b) => ({ value: b, label: `${b}-bit` }))} />
        <Segmented label="Encoding" value={enc} onChange={setEnc} options={ENCODINGS} />
        <T variant="small">
          {bits / 8} random bytes → {encodedLength(bits, enc)} characters of {enc === "hex" ? "hexadecimal" : enc === "base64" ? "standard Base64 (with = padding)" : "URL-safe Base64 (no padding)"}.
        </T>
        <Toggle label="As a .env line" checked={env} onChange={setEnv} />
        {env ? (
          <Field label="Variable name">
            <TextField mono value={varName} onChangeText={setVarName} autoCapitalize="characters" />
          </Field>
        ) : null}
        <LabeledStepper label="How many" value={count} onChange={setCount} min={1} max={50} />
      </Card>
      <Card>
        <Row style={{ justifyContent: "space-between" }}>
          <T variant="label">Secret keys</T>
          <Button small icon={RefreshCw} title="Generate new" onPress={() => setSeed((x) => x + 1)} />
        </Row>
        {keys.map((k, i) => (
          <View key={`${i}-${k}`} style={{ gap: 4 }}>
            <T selectable variant="mono">
              {k}
            </T>
            <CopyButton text={k} />
          </View>
        ))}
        {keys.length > 1 ? (
          <Row wrap>
            <CopyButton text={all} label="Copy all" />
            <ShareTextButton text={all} fileName={env ? "secrets.env" : "secret-keys.txt"} />
          </Row>
        ) : null}
      </Card>
      <Notice title={`${s.label} · ${bits} bits`}>
        {
          "HMAC / JWT HS256 and session secrets: 256 bits is the right size (HS512: 512). AES-256 keys are exactly 256 bits. Generated with your phone's secure random generator; nothing is sent or saved. Keep keys in a secrets manager or environment variable, never in source control."
        }
      </Notice>
    </View>
  );
}
