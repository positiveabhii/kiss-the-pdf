"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, Eraser, ShieldAlert, Sparkles, XCircle } from "lucide-react";
import { Field, Notice, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { algFamily, CLAIM_NAMES, decodeJwt, isJwtAlg, relative, TIME_CLAIMS, timeStatus, verifyJwt, type SecretEncoding, type VerifyResult } from "./jwt-core";
import { useLocale, useT } from "@/i18n/client";
import { LOCALE_INFO } from "@/i18n/locales";
import { msg } from "@/i18n/msg";
import { errorText } from "./ui-error";

export const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzhmM2EyYyIsIm5hbWUiOiJBc2hhIFZlcm1hIiwiZW1haWwiOiJhc2hhQGV4YW1wbGUuY29tIiwicm9sZXMiOlsiZWRpdG9yIiwiYmlsbGluZyJdLCJpYXQiOjE3MzU2ODk2MDAsImV4cCI6MTg5MzQ1NjAwMH0.Y1UqtWeeqnd5dCAmZuNQihV8zTBQbepgsG1gyKutVy8";
const SAMPLE_SECRET = "kissthepdf-demo-secret";

const fmtTime = (sec: number) => {
  const d = new Date(sec * 1000);
  return Number.isNaN(d.getTime()) ? msg("invalid date") : d.toISOString().replace(".000Z", "Z");
};

function JsonBlock({ title, json, tone }: { title: string; json: string; tone: string }) {
  const t = useT();
  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <span className={cn("h-3 w-3 rounded-sm border-2 border-ink", tone)} aria-hidden="true" />
          {t(title)}
        </span>
      }
      bodyClassName="p-0"
      actions={<CopyButton text={json} />}
    >
      <pre className="kp-scroll max-h-[30vh] overflow-auto whitespace-pre-wrap break-words p-3 font-mono text-[12.5px] leading-relaxed text-ink">{json}</pre>
    </Panel>
  );
}

/** Decode a JWT, explain its claims and verify its signature (HS*, RS*, PS*, ES*, EdDSA). */
export default function JwtDecoder() {
  const t = useT();
  const localeTag = LOCALE_INFO[useLocale()].tag;
  const [token, setToken] = useState("");
  const [key, setKey] = useState("");
  const [secretEnc, setSecretEnc] = useState<SecretEncoding>("utf8");
  const [verify, setVerify] = useState<(VerifyResult & { error?: string }) | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const deferred = useDeferredValue(token);
  const run = useRef(0);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const decoded = useMemo(() => {
    if (!deferred.trim()) return null;
    try {
      return { d: decodeJwt(deferred) };
    } catch (e) {
      return { error: errorText(e, t) };
    }
  }, [deferred, t]);

  const d = decoded && "d" in decoded ? decoded.d : null;
  const alg = d?.header.alg;
  const family = isJwtAlg(alg) ? algFamily(alg) : null;

  useEffect(() => {
    const id = ++run.current;
    if (!d || !key.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing a derived async result
      setVerify(null);
      return;
    }
    verifyJwt(deferred, key, secretEnc)
      .then((r) => id === run.current && setVerify(r))
      .catch((e: unknown) => id === run.current && setVerify({ valid: false, message: "", source: "", error: errorText(e, t) }));
  }, [d, deferred, key, secretEnc, t]);

  const payload = d && typeof d.payload === "object" ? d.payload : null;
  const status = payload && now !== null ? timeStatus(payload, now, 0, localeTag) : null;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-2">
      <div className="min-w-0 space-y-3">
        <Panel
          title={msg("Encoded token")}
          bodyClassName="p-0"
          actions={
            <>
              <button
                type="button"
                onClick={() => {
                  setToken(SAMPLE_JWT);
                  setKey(SAMPLE_SECRET);
                  setSecretEnc("utf8");
                }}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-ink hover:bg-butter-soft"
              >
                <Sparkles size={13} /> {t("Sample")}
              </button>
              <button type="button" onClick={() => setToken("")} disabled={!token} aria-label={t("Clear token")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft disabled:opacity-30">
                <Eraser size={14} />
              </button>
            </>
          }
        >
          <textarea
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder={t("Paste a JWT (eyJhbGciOi…). A Bearer prefix is fine.")}
            spellCheck={false}
            aria-label={t("Encoded token")}
            className="kp-scroll h-[clamp(140px,calc(100dvh-600px),240px)] w-full resize-none break-all bg-white p-3 font-mono text-[13px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </Panel>
        {decoded && "error" in decoded && <Notice tone="error">{decoded.error}</Notice>}

        <Panel title={msg("Verify signature")}>
          <div className="space-y-3">
            {!d ? (
              <p className="text-sm text-ink-muted">{t("Paste a token first.")}</p>
            ) : alg === "none" ? (
              <Notice tone="error">{t("This token uses alg \"none\": it has no signature, so anyone could have written it. Never accept it.")}</Notice>
            ) : !family ? (
              <Notice tone="warning">{t("Unsupported algorithm {alg}. Verification supports HS, RS, PS and ES 256/384/512 and EdDSA.", { alg: String(JSON.stringify(alg)) })}</Notice>
            ) : family === "HS" ? (
              <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                <Field label={t("{alg} secret", { alg: String(alg) })} htmlFor="jwt-secret">
                  <TextInput id="jwt-secret" value={key} onChange={(e) => setKey(e.target.value)} placeholder={t("The shared secret")} className="font-mono" spellCheck={false} autoComplete="off" />
                </Field>
                <Field label={msg("Secret is")} htmlFor="jwt-secret-enc">
                  <Select
                    id="jwt-secret-enc"
                    value={secretEnc}
                    onChange={setSecretEnc}
                    options={[
                      { value: "utf8", label: msg("Text") },
                      { value: "base64", label: "Base64 / Base64URL" },
                      { value: "hex", label: msg("Hex") },
                    ]}
                  />
                </Field>
              </div>
            ) : (
              <Field label={t("{alg} public key", { alg: String(alg) })} htmlFor="jwt-pub" hint={msg("PEM (BEGIN PUBLIC KEY), an X.509 certificate, or a JWK. Find it at the issuer's /.well-known/jwks.json.")}>
                <TextArea id="jwt-pub" value={key} onChange={(e) => setKey(e.target.value)} placeholder={"-----BEGIN PUBLIC KEY-----\n…\n-----END PUBLIC KEY-----"} className="kp-scroll h-[110px] resize-none font-mono text-[12px]" spellCheck={false} />
              </Field>
            )}
            {verify && (
              <p className={cn("flex items-start gap-1.5 text-sm font-bold", verify.valid ? "text-ink" : "text-coral")} aria-live="polite">
                {verify.valid ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <XCircle size={16} className="mt-0.5 shrink-0" />}
                {verify.error ?? t(verify.source, verify.vars)}
              </p>
            )}
            <p className="text-[11px] text-ink-muted">{t("Keys and tokens stay in this tab: decoding and verification use your browser's Web Crypto.")}</p>
          </div>
        </Panel>
      </div>

      <div className="kp-scroll min-w-0 space-y-3 lg:max-h-[calc(100dvh-220px)] lg:overflow-auto lg:pr-1">
        {!d ? (
          <div className="rounded-xl border-2 border-dashed border-ink/40 bg-white/60 p-6 text-sm text-ink-muted">{t("The decoded header, payload and claims appear here.")}</div>
        ) : (
          <>
            {status && (
              <div
                className={cn(
                  "flex items-center gap-2 rounded-xl border-2 border-ink px-3 py-2 text-sm font-bold text-ink shadow-chunky-sm",
                  status.state === "valid" ? "bg-mint" : status.state === "no-exp" ? "bg-butter" : "bg-coral-soft"
                )}
                aria-live="polite"
              >
                {status.state === "valid" ? <CheckCircle2 size={16} /> : <ShieldAlert size={16} />}
                {t(status.source, status.vars)}
              </div>
            )}
            <JsonBlock title={`${t("Header")}${typeof alg === "string" ? ` · ${alg}` : ""}`} json={d.headerJson} tone="bg-coral" />
            <JsonBlock title={msg("Payload")} json={d.payloadJson} tone="bg-violet" />
            {payload && Object.keys(payload).length > 0 && (
              <Panel title={msg("Claims")} bodyClassName="p-0">
                <table className="w-full border-collapse text-left text-[12.5px]">
                  <tbody>
                    {Object.entries(payload).map(([k, v]) => (
                      <tr key={k} className="border-b border-ink/10 align-top last:border-0">
                        <th scope="row" className="w-[34%] px-3 py-1.5 font-normal">
                          <code className="font-mono font-bold text-ink">{k}</code>
                          {CLAIM_NAMES[k] && <span className="block text-[11px] text-ink-muted">{t(CLAIM_NAMES[k])}</span>}
                        </th>
                        <td className="break-all px-3 py-1.5 font-mono text-ink">
                          {typeof v === "string" ? v : JSON.stringify(v)}
                          {TIME_CLAIMS.includes(k) && typeof v === "number" && (
                            <span className="block font-sans text-[11px] text-ink-soft">
                              {t(fmtTime(v))}
                              {now !== null ? ` (${relative(v * 1000, now, localeTag)})` : ""}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Panel>
            )}
            <div className="flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-3 py-2 shadow-chunky-sm">
              <span className="h-3 w-3 shrink-0 rounded-sm border-2 border-ink bg-sky" aria-hidden="true" />
              <span className="font-display text-[12px] font-bold uppercase tracking-[0.1em] text-ink">{t("Signature")}</span>
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink-soft">{d.parts[2] || t("(empty)")}</span>
              <span className="shrink-0 font-mono text-[11px] text-ink-muted">{t("{count} bytes", { count: d.signature.length })}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
