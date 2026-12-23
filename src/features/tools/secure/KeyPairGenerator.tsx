"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { Field, Notice, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DownloadButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import {
  describeKey,
  generateKeyPair,
  KEY_ALGORITHMS,
  sshFingerprint,
  sshPrivateKey,
  sshPublicKeyLine,
  toPem,
  type GeneratedKeyPair,
  type KeyAlgorithm,
} from "./keypair";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

type Format = "openssh" | "pem" | "jwk";

const FORMATS: { value: Format; label: string }[] = [
  { value: "openssh", label: "OpenSSH" },
  { value: "pem", label: "PEM" },
  { value: "jwk", label: "JWK" },
];

const isAlgorithm = (v: unknown): v is KeyAlgorithm => KEY_ALGORITHMS.some((a) => a.value === v);
const isFormat = (v: unknown): v is Format => FORMATS.some((f) => f.value === v);

function sshFileBase(alg: KeyAlgorithm): string {
  return alg === "ed25519" ? "id_ed25519" : alg.startsWith("rsa") ? "id_rsa" : "id_ecdsa";
}

function KeyBox({ title, text, fileName, secret }: { title: string; text: string; fileName: string; secret?: boolean }) {
  const t = useT();
  return (
    <Panel
      title={title}
      bodyClassName="p-0"
      className={secret ? "border-coral" : undefined}
      actions={
        <>
          <DownloadButton data={text} fileName={fileName} mime="text/plain" />
          <CopyButton text={text} />
        </>
      }
    >
      <pre className="kp-scroll max-h-[22vh] min-h-[64px] overflow-auto whitespace-pre-wrap break-all bg-white p-3 font-mono text-[12px] leading-relaxed text-ink">{text}</pre>
    </Panel>
  );
}

export default function KeyPairGenerator({ algorithm: initialAlg, format: initialFormat }: { algorithm?: string; format?: string } = {}) {
  const t = useT();
  const [alg, setAlg] = useState<KeyAlgorithm>(isAlgorithm(initialAlg) ? initialAlg : "ed25519");
  const [format, setFormat] = useState<Format>(isFormat(initialFormat) ? initialFormat : "openssh");
  const [comment, setComment] = useState("");
  const [pair, setPair] = useState<GeneratedKeyPair | null>(null);
  const [fingerprint, setFingerprint] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = useRef(0);

  const generate = useCallback(async (which: KeyAlgorithm) => {
    const id = ++run.current;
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
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (id === run.current) setBusy(false);
    }
  }, []);

  // A new key whenever the algorithm changes (and on first load).
  useEffect(() => {
    const timer = setTimeout(() => void generate(alg), 0);
    return () => clearTimeout(timer);
  }, [alg, generate]);

  const current = pair && pair.algorithm === alg ? pair : null;
  const base = sshFileBase(alg);

  // Memoised so the private key's random check bytes don't change on every render.
  const { publicText, privateText, pubName, privName } = useMemo(() => {
    if (!current) return { publicText: "", privateText: "", pubName: "", privName: "" };
    if (format === "openssh") {
      return {
        publicText: sshPublicKeyLine(current.publicJwk, comment) + "\n",
        privateText: sshPrivateKey(current.privateJwk, comment),
        pubName: `${base}.pub`,
        privName: base,
      };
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

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div className="min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <div>
          <span className="mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft" id="kp-alg-label">
            {t("Algorithm")}
          </span>
          <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-labelledby="kp-alg-label">
            {KEY_ALGORITHMS.map((a) => (
              <button
                key={a.value}
                type="button"
                role="radio"
                aria-checked={alg === a.value}
                onClick={() => setAlg(a.value)}
                className={cn(
                  "rounded-lg border-2 border-ink px-2.5 py-1.5 text-left text-xs font-bold transition-colors",
                  alg === a.value ? "bg-ink text-white" : "bg-white text-ink hover:bg-butter-soft"
                )}
              >
                {a.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-ink-muted">{t(info.hint)}</p>
        </div>

        <SegmentedControl label={msg("Format")} value={format} onChange={setFormat} options={FORMATS} />

        {format === "openssh" && (
          <Field label={msg("Comment")} htmlFor="kp-comment" hint={msg("Shown after the key in authorized_keys, usually you@machine.")}>
            <TextInput id="kp-comment" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="you@laptop" autoComplete="off" />
          </Field>
        )}

        <button
          type="button"
          onClick={() => void generate(alg)}
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2.5 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
          {busy ? (alg.startsWith("rsa") ? t("Generating (RSA can take a few seconds)…") : t("Generating…")) : t("Generate new key pair")}
        </button>

        <Notice tone="warning">
          {t("Keep the private key secret: anyone with it can sign in or sign as you. Keys are generated by your browser's Web Crypto and never leave this tab.")}
        </Notice>
      </div>

      <div className="min-w-0 space-y-3" aria-busy={busy}>
        {error ? (
          <Notice tone="error">{t(error)}</Notice>
        ) : !current ? (
          <div className="flex min-h-[200px] items-center justify-center gap-2 rounded-xl border-2 border-ink bg-white text-sm text-ink-muted shadow-chunky-sm">
            <Loader2 size={16} className="animate-spin" /> {t("Generating {type} key pair…", { type: describeKey(alg) })}
          </div>
        ) : (
          <>
            <StatGrid
              items={[
                { label: msg("Key"), value: describeKey(alg), copy: false },
                { label: msg("SHA-256 fingerprint"), value: fingerprint, hint: msg("As shown by ssh-keygen -lf and GitHub") },
              ]}
            />
            <KeyBox title={format === "openssh" ? t("Public key · {name}", { name: pubName }) : msg("Public key")} text={publicText} fileName={pubName} />
            <KeyBox title={format === "openssh" ? t("Private key · {name}", { name: privName }) : msg("Private key")} text={privateText} fileName={privName} secret />
            <p className="text-[11px] leading-relaxed text-ink-muted">
              {format === "openssh" ? (
                rich(
                  t("Save both files in <dir>~/.ssh/</dir>, run <chmod>chmod 600</chmod>, and paste the public key into GitHub, GitLab or a server's <keys>authorized_keys</keys>. The private key is not passphrase-protected; add one with <pass>ssh-keygen -p</pass>."),
                  {
                    dir: (c) => <code className="font-mono">{c}</code>,
                    chmod: () => <code className="font-mono">chmod 600 ~/.ssh/{base}</code>,
                    keys: (c) => <code className="font-mono">{c}</code>,
                    pass: () => <code className="font-mono">ssh-keygen -p -f ~/.ssh/{base}</code>,
                  }
                )
              ) : format === "pem" ? (
                rich(t("Public key in SPKI and private key in unencrypted PKCS#8, the formats OpenSSL, Node.js, Java and most JWT libraries read. Encrypt the private key at rest, e.g. <code>openssl pkcs8</code>."), {
                  code: () => <code className="font-mono">openssl pkcs8 -topk8 -v2 aes-256-cbc</code>,
                })
              ) : (
                <>
                  {t("JSON Web Keys (RFC 7517) for JOSE and JWT libraries.")}{" "}
                  {alg.startsWith("rsa") ? t("The key is tagged RS256; the same RSA key material can be re-imported for RSA-PSS or RSA-OAEP if your library allows it.") : t("Add a kid if your JWKS needs one.")}
                </>
              )}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
