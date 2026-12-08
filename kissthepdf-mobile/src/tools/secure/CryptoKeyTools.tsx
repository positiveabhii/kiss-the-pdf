import { getRandomBytes } from "expo-crypto";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { CheckCircle2, Eye, EyeOff, RefreshCw, XCircle } from "lucide-react-native";
import { DEFAULT_COST, MAX_COST, MIN_COST, parseBcrypt, utf8Length } from "@web/features/tools/secure/bcrypt-core";
import {
  describeKey,
  generateKeyPair,
  isPhoneAlgorithm,
  KEY_ALGORITHMS,
  RSA_NOTE,
  sshFingerprint,
  sshPrivateKey,
  sshPublicKeyLine,
  toPem,
  type GeneratedKeyPair,
  type KeyAlgorithm,
} from "@web/features/tools/secure/keypair";
import { CopyButton, ShareTextButton, StatGrid } from "@/kit/results";
import { errorMessage } from "@/lib/files";
import { LabeledStepper } from "@/tools/misc/LabeledStepper";
import { useTheme } from "@/theme/theme";
import { Button, Card, Chip, Field, IconButton, Notice, Row, Segmented, T, TextField } from "@/ui/primitives";
import { installBcryptRandom, runBcrypt } from "./bcrypt-run";

/*
 * Key Pair Generator and bcrypt Generator: mobile screens for
 * kissthepdf-web/src/features/tools/secure/{KeyPairGenerator,BcryptGenerator}.tsx.
 * Keys come from @noble/curves through the website's keypair.ts (adapted copy), so the
 * OpenSSH, PEM and JWK text is byte-for-byte the website's format. bcrypt is bcryptjs,
 * with salts from the phone's secure random generator.
 */

// bcryptjs looks for Web Crypto or Node's crypto module; neither is guaranteed on Hermes.
installBcryptRandom(getRandomBytes);

/* ------------------------------------------------------------------ key pair */

type Format = "openssh" | "pem" | "jwk";

const FORMATS: { value: Format; label: string }[] = [
  { value: "openssh", label: "OpenSSH" },
  { value: "pem", label: "PEM" },
  { value: "jwk", label: "JWK" },
];

function sshFileBase(alg: KeyAlgorithm): string {
  return alg === "ed25519" ? "id_ed25519" : alg.startsWith("rsa") ? "id_rsa" : "id_ecdsa";
}

function KeyBox({ title, text, fileName, secret }: { title: string; text: string; fileName: string; secret?: boolean }) {
  const c = useTheme();
  return (
    <Card style={secret ? { borderColor: c.danger } : undefined}>
      <T variant="label">{title}</T>
      <T selectable variant="mono" style={{ fontSize: 12 }}>
        {text}
      </T>
      <Row wrap>
        <CopyButton text={text} />
        <ShareTextButton text={text} fileName={fileName} label="Save / share" />
      </Row>
    </Card>
  );
}

export function KeyPairGenerator() {
  const [alg, setAlg] = useState<KeyAlgorithm>("ed25519");
  const [format, setFormat] = useState<Format>("openssh");
  const [comment, setComment] = useState("");
  const [pair, setPair] = useState<GeneratedKeyPair | null>(null);
  const [fingerprint, setFingerprint] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = useRef(0);

  const generate = useCallback(async (which: KeyAlgorithm) => {
    const id = ++run.current;
    if (!isPhoneAlgorithm(which)) {
      setPair(null);
      setBusy(false);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const k = await generateKeyPair(which);
      const fp = await sshFingerprint(k.publicJwk);
      if (id !== run.current) return;
      setPair(k);
      setFingerprint(fp);
    } catch (e) {
      if (id !== run.current) return;
      setPair(null);
      setError(errorMessage(e));
    } finally {
      if (id === run.current) setBusy(false);
    }
  }, []);

  // A new key whenever the algorithm changes (and on first load).
  useEffect(() => {
    const t = setTimeout(() => void generate(alg), 0);
    return () => clearTimeout(t);
  }, [alg, generate]);

  const current = pair && pair.algorithm === alg ? pair : null;
  const base = sshFileBase(alg);

  // Memoised so the private key's random check bytes don't change on every render.
  const { publicText, privateText, pubName, privName } = useMemo(() => {
    if (!current) return { publicText: "", privateText: "", pubName: "", privName: "" };
    if (format === "openssh") {
      return { publicText: sshPublicKeyLine(current.publicJwk, comment) + "\n", privateText: sshPrivateKey(current.privateJwk, comment), pubName: `${base}.pub`, privName: base };
    }
    if (format === "pem") {
      return { publicText: toPem(current.spki, "PUBLIC KEY"), privateText: toPem(current.pkcs8, "PRIVATE KEY"), pubName: "public.pem", privName: "private.pem" };
    }
    return {
      publicText: JSON.stringify(current.publicJwk, null, 2) + "\n",
      privateText: JSON.stringify(current.privateJwk, null, 2) + "\n",
      pubName: "public.jwk.json",
      privName: "private.jwk.json",
    };
  }, [current, format, comment, base]);

  const info = KEY_ALGORITHMS.find((a) => a.value === alg)!;
  const phone = isPhoneAlgorithm(alg);

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <T variant="label">Algorithm</T>
        <Row wrap>
          {KEY_ALGORITHMS.map((a) => (
            <Chip key={a.value} label={isPhoneAlgorithm(a.value) ? a.label : `${a.label} (website)`} active={alg === a.value} onPress={() => setAlg(a.value)} />
          ))}
        </Row>
        <T variant="small">{info.hint}</T>
        <Segmented label="Format" value={format} onChange={setFormat} options={FORMATS} />
        {format === "openssh" ? (
          <Field label="Comment" hint="Shown after the key in authorized_keys, usually you@machine.">
            <TextField value={comment} onChangeText={setComment} placeholder="you@laptop" autoCapitalize="none" autoCorrect={false} autoComplete="off" />
          </Field>
        ) : null}
        <Button icon={RefreshCw} title={busy ? "Generating…" : "Generate new key pair"} busy={busy} disabled={!phone} onPress={() => void generate(alg)} />
      </Card>

      {!phone ? (
        <Notice tone="warning" title="RSA is on the website">
          {RSA_NOTE}
        </Notice>
      ) : error ? (
        <Notice tone="error">{error}</Notice>
      ) : current ? (
        <>
          <StatGrid
            items={[
              { label: "Key", value: describeKey(alg) },
              { label: "SHA-256 fingerprint", value: fingerprint, hint: "As shown by ssh-keygen -lf and GitHub" },
            ]}
          />
          <KeyBox title={format === "openssh" ? `Public key · ${pubName}` : "Public key"} text={publicText} fileName={pubName} />
          <KeyBox title={format === "openssh" ? `Private key · ${privName}` : "Private key"} text={privateText} fileName={privName} secret />
          <T variant="small">
            {format === "openssh"
              ? `Save both files in ~/.ssh/, run chmod 600 ~/.ssh/${base}, and paste the public key into GitHub, GitLab or a server's authorized_keys. The private key is not passphrase-protected; add one with ssh-keygen -p -f ~/.ssh/${base}.`
              : format === "pem"
                ? "Public key in SPKI and private key in unencrypted PKCS#8, the formats OpenSSL, Node.js, Java and most JWT libraries read. Encrypt the private key at rest, e.g. openssl pkcs8 -topk8 -v2 aes-256-cbc."
                : "JSON Web Keys (RFC 7517) for JOSE and JWT libraries. Add a kid if your JWKS needs one."}
          </T>
        </>
      ) : (
        <T variant="small">Generating {describeKey(alg)} key pair…</T>
      )}

      <Notice tone="warning">
        Keep the private key secret: anyone with it can sign in or sign as you. Keys are made on this phone with @noble/curves and its secure random generator, and are never sent or saved. Sharing a
        private key file puts a copy wherever you send it.
      </Notice>
    </View>
  );
}

/* ------------------------------------------------------------------ bcrypt */

function SecretInput({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <Row>
      <View style={{ flex: 1 }}>
        <TextField
          value={value}
          onChangeText={onChange}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          textContentType="none"
          importantForAutofill="no"
          placeholder={placeholder}
          accessibilityLabel={label}
        />
      </View>
      <IconButton icon={visible ? EyeOff : Eye} label={visible ? "Hide password" : "Show password"} onPress={() => setVisible(!visible)} />
    </Row>
  );
}

function Progress({ value, label }: { value: number; label: string }) {
  const c = useTheme();
  const pct = Math.round(value * 100);
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: pct }} style={{ height: 10, borderRadius: 999, borderWidth: 2, borderColor: c.border, overflow: "hidden" }}>
      <View style={{ height: "100%", width: `${pct}%`, backgroundColor: c.accent }} />
    </View>
  );
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(2)} s`;

export function BcryptGenerator() {
  const c = useTheme();
  const [password, setPassword] = useState("");
  const [cost, setCost] = useState(DEFAULT_COST);
  const [hashing, setHashing] = useState<number | null>(null);
  const [hashed, setHashed] = useState<{ hash: string; ms: number; cost: number } | null>(null);
  const [hashError, setHashError] = useState<string | null>(null);

  const [vPassword, setVPassword] = useState("");
  const [vHash, setVHash] = useState("");
  const [verifying, setVerifying] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<{ ok: boolean; ms: number } | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const bytes = utf8Length(password);
  const vParsed = vHash.trim() ? parseBcrypt(vHash) : null;
  const vBad = !vParsed || "error" in vParsed;

  const doHash = async () => {
    setHashError(null);
    setHashing(0);
    try {
      const r = await runBcrypt({ op: "hash", password, cost }, setHashing);
      setHashed({ hash: String(r.result), ms: r.ms, cost });
    } catch (e) {
      setHashError(errorMessage(e));
    } finally {
      setHashing(null);
    }
  };

  const doVerify = async () => {
    setVerifyError(null);
    setVerdict(null);
    if (vBad) return;
    setVerifying(0);
    try {
      const r = await runBcrypt({ op: "verify", password: vPassword, hash: vHash.trim() }, setVerifying);
      setVerdict({ ok: r.result === true, ms: r.ms });
    } catch (e) {
      setVerifyError(errorMessage(e));
    } finally {
      setVerifying(null);
    }
  };

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <T variant="heading">Hash a password</T>
        <Field label="Password" hint={`${bytes} of 72 bytes used`}>
          <SecretInput label="Password to hash" value={password} onChange={setPassword} placeholder="Text to hash" />
        </Field>
        {bytes > 72 ? (
          <Notice tone="warning">
            bcrypt ignores everything after the first 72 bytes, so two passwords that share those 72 bytes get the same hash. Use a shorter password, or pre-hash long input in your application.
          </Notice>
        ) : null}
        <LabeledStepper label="Cost (work factor)" value={cost} onChange={setCost} min={MIN_COST} max={MAX_COST} />
        <T variant="small">
          2^{cost} = {(2 ** cost).toLocaleString("en-US")} rounds. Each step doubles the time. 10 is the minimum OWASP recommends; 12 is a common choice. On a phone, cost 12 takes a few seconds and 15
          can take half a minute or more.
        </T>
        <Button title={hashing !== null ? `Hashing… ${Math.round(hashing * 100)}%` : "Generate hash"} busy={hashing !== null} onPress={() => void doHash()} />
        {hashing !== null ? <Progress value={hashing} label="Hashing" /> : null}
        {hashError ? <Notice tone="error">{hashError}</Notice> : null}
        {hashed ? (
          <View style={{ gap: 8 }}>
            <T selectable variant="mono" accessibilityLiveRegion="polite">
              {hashed.hash}
            </T>
            <CopyButton text={hashed.hash} label="Copy hash" />
            <StatGrid
              items={[
                { label: "Version", value: hashed.hash.slice(1, 3) },
                { label: "Cost", value: String(hashed.cost) },
                { label: "Time", value: seconds(hashed.ms), hint: "on this phone" },
              ]}
            />
            <T variant="small">The 22 characters after the cost are a random salt, so hashing the same password again gives a different hash. Both verify.</T>
          </View>
        ) : null}
      </Card>

      <Card>
        <T variant="heading">Verify a password</T>
        <Field label="Password">
          <SecretInput
            label="Password to check"
            value={vPassword}
            onChange={(v) => {
              setVPassword(v);
              setVerdict(null);
            }}
            placeholder="Password to check"
          />
        </Field>
        <Field label="bcrypt hash">
          <TextField
            mono
            value={vHash}
            onChangeText={(v) => {
              setVHash(v);
              setVerdict(null);
            }}
            placeholder="$2b$12$…"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            spellCheck={false}
          />
        </Field>
        {vParsed && "error" in vParsed ? (
          <T variant="small" color={c.danger}>
            {vParsed.error}
          </T>
        ) : null}
        {vParsed && !("error" in vParsed) ? (
          <T variant="small">
            Version {vParsed.version} · cost {vParsed.cost} · salt {vParsed.salt}
          </T>
        ) : null}
        {hashed && !vHash ? (
          <Button
            small
            kind="ghost"
            title="Use the hash from above"
            onPress={() => {
              setVHash(hashed.hash);
              setVPassword(password);
            }}
          />
        ) : null}
        <Button title={verifying !== null ? `Checking… ${Math.round(verifying * 100)}%` : "Check password"} busy={verifying !== null} disabled={vBad} onPress={() => void doVerify()} />
        {verifying !== null ? <Progress value={verifying} label="Checking" /> : null}
        {verifyError ? <Notice tone="error">{verifyError}</Notice> : null}
        {verdict ? (
          <Row style={{ padding: 12, borderRadius: 12, borderWidth: 2, borderColor: c.border, backgroundColor: verdict.ok ? c.successSoft : c.dangerSoft }}>
            {verdict.ok ? <CheckCircle2 size={18} color={c.ink} /> : <XCircle size={18} color={c.ink} />}
            <T variant="bodyBold" style={{ flex: 1 }} accessibilityLiveRegion="polite">
              {verdict.ok ? "Match: this password produces this hash." : "No match: this password does not produce this hash."}
            </T>
            <T variant="small">{seconds(verdict.ms)}</T>
          </Row>
        ) : null}
      </Card>

      <Notice>
        Hashing and checking run on this phone with bcryptjs, in small steps so the screen stays responsive. Passwords and hashes are never sent or stored. The check compares in constant time. Salts come
        from the phone&apos;s secure random generator.
      </Notice>
    </View>
  );
}
