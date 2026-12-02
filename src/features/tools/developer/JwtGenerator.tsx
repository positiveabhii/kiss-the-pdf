"use client";

import { useEffect, useRef, useState } from "react";
import { KeyRound, RefreshCw } from "lucide-react";
import { Field, Notice, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { algFamily, generateKeyPair, JWT_ALGS, minHmacBytes, randomSecret, secretBytes, signJwt, type JwtAlg, type SecretEncoding } from "./jwt-core";

const ALG_LABEL: Record<string, string> = {
  HS: "HMAC + SHA",
  RS: "RSA PKCS#1 v1.5",
  PS: "RSA-PSS",
  ES: "ECDSA",
  EdDSA: "Ed25519",
};

const DEFAULT_PAYLOAD = `{
  "sub": "user_123",
  "name": "Asha Verma",
  "roles": ["editor"],
  "iat": 1735689600,
  "exp": 1893456000
}`;

const textareaClass = "kp-scroll w-full resize-none bg-white p-3 font-mono text-[12.5px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none";

function parseObject(text: string, what: string): Record<string, unknown> {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch (e) {
    throw new Error(`${what} is not valid JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
  if (!v || typeof v !== "object" || Array.isArray(v)) throw new Error(`${what} must be a JSON object ({ … }).`);
  return v as Record<string, unknown>;
}

/** Build and sign a JWT with HS*, RS*, PS*, ES* or EdDSA in the browser. */
export default function JwtGenerator() {
  const [alg, setAlg] = useState<JwtAlg>("HS256");
  const [extraHeader, setExtraHeader] = useState('{\n  "typ": "JWT"\n}');
  const [payload, setPayload] = useState(DEFAULT_PAYLOAD);
  const [secret, setSecret] = useState("");
  const [secretEnc, setSecretEnc] = useState<SecretEncoding>("utf8");
  const [privateKey, setPrivateKey] = useState("");
  const [publicKey, setPublicKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const run = useRef(0);
  const fam = algFamily(alg);
  const keyText = fam === "HS" ? secret : privateKey;

  useEffect(() => {
    const id = ++run.current;
    (async () => {
      try {
        const header = { alg, ...parseObject(extraHeader, "The header") };
        header.alg = alg;
        const body = parseObject(payload, "The payload");
        if (!keyText) throw new Error(fam === "HS" ? "Enter a secret, or click Random secret." : "Paste a PKCS#8 private key, or click Generate test key pair.");
        const t = await signJwt(header, body, keyText, secretEnc);
        if (id === run.current) {
          setToken(t);
          setError(null);
        }
      } catch (e) {
        if (id === run.current) {
          setToken("");
          setError(e instanceof Error ? e.message : String(e));
        }
      }
    })();
  }, [alg, extraHeader, payload, keyText, secretEnc, fam]);

  const setClaim = (name: string, offsetSec: number | null) => {
    try {
      const obj = parseObject(payload, "The payload");
      const nowSec = Math.floor(Date.now() / 1000);
      obj[name] = offsetSec === null ? nowSec : nowSec + offsetSec;
      if (name === "exp" && obj.iat === undefined) obj.iat = nowSec;
      setPayload(JSON.stringify(obj, null, 2));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const genPair = async () => {
    setBusy(true);
    try {
      const { privatePem, publicPem } = await generateKeyPair(alg);
      setPrivateKey(privatePem);
      setPublicKey(publicPem);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const shortSecret = (() => {
    if (fam !== "HS" || !secret) return null;
    try {
      const n = secretBytes(secret, secretEnc).length;
      return n < minHmacBytes(alg) ? `This secret is ${n} bytes. RFC 7518 requires at least ${minHmacBytes(alg)} bytes for ${alg}; short secrets can be brute-forced offline from any token.` : null;
    } catch {
      return null;
    }
  })();

  const chip = "rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-[11px] font-bold text-ink hover:bg-butter-soft";

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-2">
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-end gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
          <Field label="Algorithm" htmlFor="jwtg-alg">
            <Select id="jwtg-alg" value={alg} onChange={(v) => {
                const next = v as JwtAlg;
                const sameKeyType = (a: JwtAlg) => (a.startsWith("PS") ? "RS" : a.startsWith("ES") ? a : algFamily(a));
                if (sameKeyType(next) !== sameKeyType(alg)) {
                  setPrivateKey("");
                  setPublicKey("");
                }
                setAlg(next);
              }} options={JWT_ALGS.map((a) => ({ value: a, label: `${a} · ${ALG_LABEL[algFamily(a)]}` }))} />
          </Field>
        </div>
        <Panel title="Payload (claims)" bodyClassName="p-0" actions={<CopyButton text={payload} size="icon" label="Copy payload" />}>
          <textarea value={payload} onChange={(e) => setPayload(e.target.value)} spellCheck={false} aria-label="Payload JSON" className={`${textareaClass} h-[clamp(120px,calc(100dvh-640px),220px)]`} />
          <div className="flex flex-wrap items-center gap-1.5 border-t-2 border-ink/10 px-3 py-2">
            <span className="mr-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink-muted">Set</span>
            <button type="button" className={chip} onClick={() => setClaim("iat", null)}>
              iat = now
            </button>
            <button type="button" className={chip} onClick={() => setClaim("exp", 3600)}>
              exp +1 hour
            </button>
            <button type="button" className={chip} onClick={() => setClaim("exp", 86400)}>
              exp +1 day
            </button>
            <button type="button" className={chip} onClick={() => setClaim("exp", 7 * 86400)}>
              exp +7 days
            </button>
            <button type="button" className={chip} onClick={() => setClaim("nbf", null)}>
              nbf = now
            </button>
          </div>
        </Panel>
        <Panel title="Header (alg is set for you)" bodyClassName="p-0">
          <textarea value={extraHeader} onChange={(e) => setExtraHeader(e.target.value)} spellCheck={false} aria-label="Header JSON" className={`${textareaClass} h-[72px]`} />
        </Panel>
      </div>

      <div className="min-w-0 space-y-3">
        <Panel title={fam === "HS" ? "Secret" : "Private key"}>
          {fam === "HS" ? (
            <div className="space-y-2">
              <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                <Field label="Shared secret" htmlFor="jwtg-secret">
                  <TextInput id="jwtg-secret" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="Secret used to sign and verify" className="font-mono" autoComplete="off" spellCheck={false} />
                </Field>
                <Field label="Secret is" htmlFor="jwtg-secret-enc">
                  <Select
                    id="jwtg-secret-enc"
                    value={secretEnc}
                    onChange={setSecretEnc}
                    options={[
                      { value: "utf8", label: "Text" },
                      { value: "base64", label: "Base64 / Base64URL" },
                      { value: "hex", label: "Hex" },
                    ]}
                  />
                </Field>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSecret(randomSecret(minHmacBytes(alg)));
                  setSecretEnc("hex");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft"
              >
                <RefreshCw size={13} /> Random secret
              </button>
              {shortSecret && <Notice tone="warning">{shortSecret}</Notice>}
            </div>
          ) : (
            <div className="space-y-2">
              <TextArea
                aria-label="Private key (PKCS#8 PEM or JWK)"
                value={privateKey}
                onChange={(e) => setPrivateKey(e.target.value)}
                placeholder={"-----BEGIN PRIVATE KEY-----\n…\n-----END PRIVATE KEY-----"}
                className="kp-scroll h-[110px] resize-none font-mono text-[12px]"
                spellCheck={false}
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={genPair}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft disabled:opacity-50"
                >
                  <KeyRound size={13} /> {busy ? "Generating…" : "Generate test key pair"}
                </button>
                {publicKey && <CopyButton text={publicKey} label="Copy public key" />}
              </div>
              <p className="text-[11px] text-ink-muted">PKCS#8 PEM (BEGIN PRIVATE KEY) or a private JWK. The generated pair never leaves this tab; the public key is what verifiers need.</p>
            </div>
          )}
        </Panel>
        <Panel title={`Signed token · ${alg}`} bodyClassName="p-0" actions={<CopyButton text={token} />}>
          <p className="kp-scroll max-h-[28vh] min-h-[96px] select-all overflow-auto break-all p-3 font-mono text-[12.5px] leading-relaxed text-ink" aria-live="polite">
            {token ? (
              (() => {
                const [h, p, s] = token.split(".");
                return (
                  <>
                    <span className="text-coral">{h}</span>.<span className="text-violet">{p}</span>.<span className="text-cobalt">{s}</span>
                  </>
                );
              })()
            ) : (
              <span className="text-ink-muted">The token appears here.</span>
            )}
          </p>
        </Panel>
        {error && <Notice tone="error">{error}</Notice>}
      </div>
    </div>
  );
}
