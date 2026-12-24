"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import { Field, Notice, NumberInput, Select, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { base32Encode, buildOtpauth, parseSecretInput, timeStep, totp, type OtpAlgorithm } from "./totp";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Mode = "use" | "create";

const ALG_OPTIONS: { value: OtpAlgorithm; label: string }[] = [
  { value: "SHA-1", label: "SHA-1" },
  { value: "SHA-256", label: "SHA-256" },
  { value: "SHA-512", label: "SHA-512" },
];

const SAMPLE = "JBSWY3DPEHPK3PXP";

function newSecret(): Uint8Array {
  // 160 bits, the length RFC 4226 recommends for HMAC-SHA-1.
  return crypto.getRandomValues(new Uint8Array(20));
}

/** Group a code for reading: 123 456 / 1234 5678. */
const spaced = (code: string) => (code.length === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : code.length === 8 ? `${code.slice(0, 4)} ${code.slice(4)}` : code);

function Countdown({ remaining, period }: { remaining: number; period: number }) {
  const t = useT();
  const r = 26;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, remaining / period));
  const urgent = remaining <= 5;
  return (
    <div className="relative h-16 w-16 shrink-0" role="timer" aria-label={t("{count} seconds left", { count: Math.ceil(remaining) })}>
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r={r} fill="white" stroke="currentColor" strokeWidth="6" className="text-cream" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          className={urgent ? "stroke-coral" : "stroke-violet"}
          style={{ transition: "stroke-dashoffset 0.25s linear" }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-mono text-sm font-bold text-ink">{Math.ceil(remaining)}s</span>
    </div>
  );
}

export default function TotpGenerator() {
  const t = useT();
  const [mode, setMode] = useState<Mode>("use");
  const [input, setInput] = useState("");
  const [created, setCreated] = useState<Uint8Array | null>(null);
  const [issuer, setIssuer] = useState("");
  const [account, setAccount] = useState("");
  const [algorithm, setAlgorithm] = useState<OtpAlgorithm>("SHA-1");
  const [digits, setDigits] = useState(6);
  const [period, setPeriod] = useState(30);
  const [now, setNow] = useState<number | null>(null);
  const [codes, setCodes] = useState<{ key: string; prev: string; cur: string; next: string } | null>(null);
  const [qr, setQr] = useState<{ uri: string; url: string } | null>(null);

  // Clock (client only, so server and client markup match).
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 250);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  // What the codes are computed from.
  const parsed = useMemo(() => {
    if (mode === "create") {
      return created ? { secret: created, error: null, fromUri: false } : { secret: null, error: null, fromUri: false };
    }
    if (!input.trim()) return { secret: null, error: null, fromUri: false };
    try {
      const r = parseSecretInput(input);
      if (r.secret.length < 10) {
        return { secret: r.secret, error: null, fromUri: !!r.fromUri, warning: t("This secret is only {bits} bits. RFC 4226 requires at least 128 bits; most services use 160.", { bits: r.secret.length * 8 }), uri: r.fromUri };
      }
      return { secret: r.secret, error: null, fromUri: !!r.fromUri, uri: r.fromUri };
    } catch (e) {
      return { secret: null, error: e instanceof Error ? e.message : String(e), fromUri: false };
    }
  }, [mode, input, created, t]);

  // Settings from an otpauth:// link override the manual ones.
  const uriCfg = "uri" in parsed ? parsed.uri : undefined;
  const alg = uriCfg?.algorithm ?? algorithm;
  const dig = uriCfg?.digits ?? digits;
  const per = uriCfg?.period ?? (Number.isInteger(period) && period >= 1 && period <= 3600 ? period : 30);
  const secret = parsed.secret;

  const seconds = now === null ? null : now / 1000;
  const step = seconds === null ? null : timeStep(seconds, per);
  const remaining = seconds === null ? per : per - (seconds % per);
  const codesKey = secret && step !== null ? `${base32Encode(secret)}|${alg}|${dig}|${per}|${step}` : "";

  useEffect(() => {
    if (!secret || step === null) return;
    let cancelled = false;
    const at = step * per;
    Promise.all([totp(secret, at - per, alg, dig, per), totp(secret, at, alg, dig, per), totp(secret, at + per, alg, dig, per)])
      .then(([prev, cur, next]) => !cancelled && setCodes({ key: codesKey, prev, cur, next }))
      .catch(() => !cancelled && setCodes(null));
    return () => {
      cancelled = true;
    };
    // codesKey captures every input that changes the codes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codesKey]);

  const shown = codes && codes.key === codesKey ? codes : null;

  // Setup link + QR for a newly created secret.
  const setupUri = mode === "create" && created ? buildOtpauth({ secret: created, algorithm: alg, digits: dig, period: per, issuer, account }) : "";
  useEffect(() => {
    if (!setupUri) return;
    let cancelled = false;
    import("qrcode")
      .then((q) => q.toDataURL(setupUri, { margin: 1, width: 360, errorCorrectionLevel: "M" }))
      .then((url) => !cancelled && setQr({ uri: setupUri, url }))
      .catch(() => !cancelled && setQr(null));
    return () => {
      cancelled = true;
    };
  }, [setupUri]);
  const qrUrl = qr && qr.uri === setupUri ? qr.url : null;

  const switchMode = (m: Mode) => {
    setMode(m);
    if (m === "create" && !created) setCreated(newSecret());
  };

  const nonStandard = alg !== "SHA-1" || dig !== 6 || per !== 30;

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="min-w-0 space-y-4 rounded-xl border-2 border-ink bg-white p-4 shadow-chunky-sm">
        <SegmentedControl
          label={msg("Secret")}
          value={mode}
          onChange={switchMode}
          options={[
            { value: "use", label: msg("Use my secret") },
            { value: "create", label: msg("Create a new secret") },
          ]}
        />

        {mode === "use" ? (
          <Field label={msg("Secret key or otpauth:// link")} htmlFor="totp-secret" hint={msg("Base32, as shown under the QR code when you set up 2FA. Spaces and lowercase are fine.")}>
            <div className="flex gap-2">
              <TextInput
                id="totp-secret"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t("e.g. JBSW Y3DP EHPK 3PXP")}
                spellCheck={false}
                autoComplete="off"
                className="font-mono"
              />
              <button type="button" onClick={() => setInput(SAMPLE)} className="inline-flex shrink-0 items-center gap-1 rounded-lg border-2 border-ink bg-white px-2.5 text-xs font-bold text-ink hover:bg-butter-soft">
                <Sparkles size={13} /> {t("Sample")}
              </button>
            </div>
          </Field>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={msg("Issuer (service name)")} htmlFor="totp-issuer">
                <TextInput id="totp-issuer" value={issuer} onChange={(e) => setIssuer(e.target.value)} placeholder={t("My App")} />
              </Field>
              <Field label={msg("Account")} htmlFor="totp-account">
                <TextInput id="totp-account" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="you@example.com" />
              </Field>
            </div>
            <div className="flex items-center gap-2 rounded-lg border-2 border-ink bg-cream px-3 py-2">
              <span className="min-w-0 flex-1 break-all font-mono text-[13px] text-ink">{created ? base32Encode(created) : "…"}</span>
              {created && <CopyButton text={base32Encode(created)} size="icon" label={msg("Copy secret")} />}
              <button type="button" onClick={() => setCreated(newSecret())} aria-label={t("New secret")} title={t("New secret")} className="rounded-md p-1.5 text-ink hover:bg-butter-soft">
                <RefreshCw size={15} />
              </button>
            </div>
          </>
        )}

        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={msg("Algorithm")} htmlFor="totp-alg">
            {uriCfg ? <p className="py-2 font-mono text-sm text-ink">{alg}</p> : <Select id="totp-alg" value={algorithm} onChange={setAlgorithm} options={ALG_OPTIONS} />}
          </Field>
          <div className="min-w-0">
            {uriCfg ? (
              <Field label={msg("Digits")}>
                <p className="py-2 font-mono text-sm text-ink">{dig}</p>
              </Field>
            ) : (
              <SegmentedControl label={msg("Digits")} size="sm" value={digits} onChange={setDigits} options={[{ value: 6, label: "6" }, { value: 8, label: "8" }]} />
            )}
          </div>
          <Field label={msg("Period")} htmlFor="totp-period">
            {uriCfg ? <p className="py-2 font-mono text-sm text-ink">{per}s</p> : <NumberInput id="totp-period" value={period} onChange={setPeriod} min={1} max={3600} suffix={t("sec")} />}
          </Field>
        </div>
        {uriCfg && <p className="text-[11px] text-ink-muted">{t("Algorithm, digits and period come from the link.")}{uriCfg.issuer ? ` (${uriCfg.issuer}${uriCfg.account ? `: ${uriCfg.account}` : ""})` : ""}</p>}

        <Notice tone="warning">
          {t("A 2FA secret is as sensitive as a password: anyone who has it can generate your codes. It stays in this tab; nothing is sent or saved.")}
        </Notice>
      </div>

      <div className="min-w-0 space-y-3">
        <Panel title={uriCfg?.issuer ? t("Code · {issuer}", { issuer: uriCfg.issuer }) : msg("Current code")} actions={shown ? <CopyButton text={shown.cur} /> : undefined}>
          {parsed.error ? (
            <p className="text-sm font-semibold text-coral" role="alert">{t(parsed.error)}</p>
          ) : !secret ? (
            <p className="text-sm text-ink-muted">{t("Paste a secret key or otpauth:// link, or create a new secret, to see live codes.")}</p>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <p className="min-w-0 flex-1 font-mono text-[clamp(2rem,6vw,3rem)] font-extrabold leading-none tracking-wider text-ink" aria-live="polite">
                  {shown ? spaced(shown.cur) : "…"}
                </p>
                <Countdown remaining={remaining} period={per} />
              </div>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg border-2 border-ink/20 px-3 py-1.5">
                  <dt className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t("Previous")}</dt>
                  <dd className="font-mono font-bold text-ink-soft">{shown ? spaced(shown.prev) : "…"}</dd>
                </div>
                <div className="rounded-lg border-2 border-ink/20 px-3 py-1.5">
                  <dt className="font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-muted">{t("Next")}</dt>
                  <dd className="font-mono font-bold text-ink-soft">{shown ? spaced(shown.next) : "…"}</dd>
                </div>
              </dl>
              {"warning" in parsed && parsed.warning && <Notice tone="warning">{parsed.warning}</Notice>}
              <p className="text-[11px] text-ink-muted">
                {t("Codes depend on this device's clock. If a code is rejected, check that the time is set automatically.")}
              </p>
            </div>
          )}
        </Panel>

        {mode === "create" && created && (
          <Panel title={msg("Set up in an authenticator app")} actions={<CopyButton text={setupUri} label={msg("Copy link")} />}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="grid h-[180px] w-[180px] shrink-0 place-items-center rounded-lg border-2 border-ink bg-white p-1">
                {qrUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local data URL
                  <img src={qrUrl} alt={t("QR code with the otpauth setup link")} width={172} height={172} className="h-[172px] w-[172px]" />
                ) : (
                  <span className="text-xs text-ink-muted">{t("Drawing QR…")}</span>
                )}
              </div>
              <div className="min-w-0 space-y-2">
                <p className="break-all font-mono text-[11.5px] text-ink-soft">{setupUri}</p>
                <p className="text-xs text-ink-soft">
                  {t("Scan with Google Authenticator, Microsoft Authenticator, Authy, 1Password, Bitwarden or any TOTP app, then confirm the code matches the one above.")}
                </p>
                {nonStandard && (
                  <Notice tone="warning">{t("Some apps (including Google Authenticator) ignore non-default settings and always use SHA-1, 6 digits and 30 seconds. Test before relying on it.")}</Notice>
                )}
              </div>
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
