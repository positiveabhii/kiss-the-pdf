"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Field, Notice, RangeInput, TextInput } from "@/features/tools/core/ui";
import { PasswordInput } from "@/features/tools/security/components/PasswordInput";
import { CopyButton, Panel, StatGrid } from "@/features/tools/kit/ui";
import { num } from "@/features/tools/kit/format";
import { cn } from "@/lib/utils";
import { DEFAULT_COST, MAX_COST, MIN_COST, parseBcrypt, utf8Length, type BcryptJob, type BcryptRequest, type BcryptResponse } from "./bcrypt-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

type Job = { resolve: (r: { result: string | boolean; ms: number }) => void; reject: (e: Error) => void; onProgress: (p: number) => void };

/** One worker per page; each request gets an id. Falls back to bcryptjs on the main thread (async, chunked) without workers. */
function useBcrypt() {
  const worker = useRef<Worker | null>(null);
  const jobs = useRef(new Map<number, Job>());
  const next = useRef(1);

  useEffect(() => {
    const pending = jobs.current;
    return () => {
      worker.current?.terminate();
      worker.current = null;
      pending.clear();
    };
  }, []);

  return useCallback(async (req: BcryptJob, onProgress: (p: number) => void) => {
    if (typeof Worker === "undefined") {
      const { default: bcrypt } = await import("bcryptjs");
      const start = performance.now();
      const result =
        req.op === "hash"
          ? await new Promise<string>((res, rej) => bcrypt.hash(req.password, req.cost, (e, h) => (e || !h ? rej(e ?? new Error(msg("bcrypt failed."))) : res(h)), onProgress))
          : await new Promise<boolean>((res, rej) => bcrypt.compare(req.password, req.hash, (e, ok) => (e || ok === undefined ? rej(e ?? new Error(msg("bcrypt failed."))) : res(ok)), onProgress));
      return { result, ms: performance.now() - start };
    }
    if (!worker.current) {
      const w = new Worker(new URL("./bcrypt.worker.ts", import.meta.url), { type: "module" });
      w.onmessage = (e: MessageEvent<BcryptResponse>) => {
        const m = e.data;
        const job = jobs.current.get(m.id);
        if (!job) return;
        if (m.type === "progress") job.onProgress(m.value);
        else {
          jobs.current.delete(m.id);
          if (m.type === "done") job.resolve({ result: m.result, ms: m.ms });
          else job.reject(new Error(m.message));
        }
      };
      w.onerror = (e) => {
        e.preventDefault();
        for (const j of jobs.current.values()) j.reject(new Error(msg("The bcrypt worker stopped unexpectedly.")));
        jobs.current.clear();
        w.terminate();
        worker.current = null;
      };
      worker.current = w;
    }
    const id = next.current++;
    return new Promise<{ result: string | boolean; ms: number }>((resolve, reject) => {
      jobs.current.set(id, { resolve, reject, onProgress });
      worker.current!.postMessage({ ...req, id } as BcryptRequest);
    });
  }, []);
}

function Progress({ value }: { value: number }) {
  const t = useT();
  return (
    <div className="h-2 overflow-hidden rounded-full border-2 border-ink bg-cream" role="progressbar" aria-label={t("Progress")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}>
      <div className="h-full bg-violet transition-[width]" style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

const actionClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-violet px-4 py-2.5 font-display text-sm font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-45";

export default function BcryptGenerator() {
  const t = useT();
  const run = useBcrypt();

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
  const vParsed = vHash.trim() ? parseBcrypt(vHash, t) : null;

  const doHash = async () => {
    setHashError(null);
    setHashing(0);
    try {
      const r = await run({ op: "hash", password, cost }, (p) => setHashing(p));
      setHashed({ hash: String(r.result), ms: r.ms, cost });
    } catch (e) {
      setHashError(e instanceof Error ? e.message : String(e));
    } finally {
      setHashing(null);
    }
  };

  const doVerify = async () => {
    setVerifyError(null);
    setVerdict(null);
    if (!vParsed || "error" in vParsed) return;
    setVerifying(0);
    try {
      const r = await run({ op: "verify", password: vPassword, hash: vHash.trim() }, (p) => setVerifying(p));
      setVerdict({ ok: r.result === true, ms: r.ms });
    } catch (e) {
      setVerifyError(e instanceof Error ? e.message : String(e));
    } finally {
      setVerifying(null);
    }
  };

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-2">
      <Panel title={msg("Hash a password")} bodyClassName="space-y-4 p-4">
        <Field label={msg("Password")} htmlFor="bc-pw" hint={t("{used} of 72 bytes used", { used: num(bytes, 0) })}>
          <PasswordInput id="bc-pw" value={password} onChange={setPassword} placeholder={msg("Text to hash")} onEnter={doHash} />
        </Field>
        {bytes > 72 && (
          <Notice tone="warning">
            {t("bcrypt ignores everything after the first 72 bytes, so two passwords that share those 72 bytes get the same hash. Use a shorter password, or pre-hash long input in your application.")}
          </Notice>
        )}
        <Field label={msg("Cost (work factor)")} htmlFor="bc-cost" hint={t("2^{cost} = {rounds} rounds. Each step doubles the time. 10 is the minimum OWASP recommends; 12 is a common choice.", { cost: String(cost), rounds: num(2 ** cost, 0) })}>
          <RangeInput id="bc-cost" min={MIN_COST} max={MAX_COST} value={cost} onChange={setCost} />
        </Field>
        <button type="button" className={actionClass} onClick={doHash} disabled={hashing !== null}>
          {hashing !== null ? <Loader2 size={16} className="animate-spin" /> : null}
          {hashing !== null ? t("Hashing… {percent}%", { percent: Math.round(hashing * 100) }) : t("Generate hash")}
        </button>
        {hashing !== null && <Progress value={hashing} />}
        {hashError && <Notice tone="error">{t(hashError)}</Notice>}
        {hashed && (
          <div className="space-y-2">
            <div className="flex items-start gap-2 rounded-lg border-2 border-ink bg-mint-soft p-3">
              <code className="min-w-0 flex-1 select-all break-all font-mono text-[13px] text-ink" aria-live="polite">
                {hashed.hash}
              </code>
              <CopyButton text={hashed.hash} size="icon" label={msg("Copy hash")} />
            </div>
            <StatGrid
              columns={3}
              items={[
                { label: msg("Version"), value: hashed.hash.slice(1, 3), copy: false },
                { label: msg("Cost"), value: String(hashed.cost), copy: false },
                { label: msg("Time"), value: `${num(hashed.ms / 1000, 2)} s`, hint: msg("on this device"), copy: false },
              ]}
            />
            <p className="text-[11px] text-ink-muted">
              {t("The 22 characters after the cost are a random salt, so hashing the same password again gives a different hash. Both verify.")}
            </p>
          </div>
        )}
      </Panel>

      <Panel title={msg("Verify a password")} bodyClassName="space-y-4 p-4">
        <Field label={msg("Password")} htmlFor="bc-vpw">
          <PasswordInput id="bc-vpw" value={vPassword} onChange={(v) => (setVPassword(v), setVerdict(null))} placeholder={msg("Password to check")} onEnter={doVerify} />
        </Field>
        <Field label={msg("bcrypt hash")} htmlFor="bc-vhash">
          <TextInput
            id="bc-vhash"
            value={vHash}
            onChange={(e) => (setVHash(e.target.value), setVerdict(null))}
            placeholder="$2b$12$…"
            spellCheck={false}
            autoComplete="off"
            className="font-mono"
          />
        </Field>
        {vParsed && "error" in vParsed && <p className="text-[12px] font-semibold text-coral">{t(vParsed.error)}</p>}
        {vParsed && !("error" in vParsed) && (
          <p className="font-mono text-[11px] text-ink-muted">
            {t("Version {version} · cost {cost} · salt {salt}", { version: vParsed.version, cost: String(vParsed.cost), salt: vParsed.salt })}
          </p>
        )}
        {hashed && !vHash && (
          <button type="button" onClick={() => (setVHash(hashed.hash), setVPassword(password))} className="text-xs font-bold text-violet underline">
            {t("Use the hash from the left")}
          </button>
        )}
        <button type="button" className={actionClass} onClick={doVerify} disabled={verifying !== null || !vParsed || "error" in vParsed}>
          {verifying !== null ? <Loader2 size={16} className="animate-spin" /> : null}
          {verifying !== null ? t("Checking… {percent}%", { percent: Math.round(verifying * 100) }) : t("Check password")}
        </button>
        {verifying !== null && <Progress value={verifying} />}
        {verifyError && <Notice tone="error">{t(verifyError)}</Notice>}
        {verdict && (
          <div className={cn("flex items-center gap-2 rounded-lg border-2 border-ink p-3 text-sm font-bold text-ink", verdict.ok ? "bg-mint" : "bg-coral-soft")} role="status">
            {verdict.ok ? <CheckCircle2 size={18} aria-hidden="true" /> : <XCircle size={18} aria-hidden="true" />}
            {verdict.ok ? t("Match: this password produces this hash.") : t("No match: this password does not produce this hash.")}
            <span className="ml-auto font-mono text-[11px] font-semibold text-ink-muted">{num(verdict.ms / 1000, 2)} s</span>
          </div>
        )}
        <Notice>
          {t("Hashing and checking run in a background worker in your browser. Passwords and hashes are never sent or stored. The check compares in constant time.")}
        </Notice>
      </Panel>
    </div>
  );
}
