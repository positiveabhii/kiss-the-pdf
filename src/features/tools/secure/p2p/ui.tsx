"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, ShieldCheck } from "lucide-react";
import { Notice, SecondaryButton } from "@/features/tools/core/ui";
import { bytes, duration } from "@/features/tools/kit/format";
import { ProgressBar } from "../VaultUi";
import { formatCode } from "./crypto";
import { RateMeter } from "./rate";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/** Session state plus speed and time left, updated at most ~7 times a second while bytes flow. */
export type View<S> = { s: S; speed: number | null; eta: number | null };

type WithProgress = { phase: string; progress?: { done: number; total: number } };

export function useSessionView<S extends WithProgress>() {
  const [view, setView] = useState<View<S> | null>(null);
  const meter = useRef(new RateMeter());
  const latest = useRef<View<S> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const push = useCallback((s: S | null) => {
    if (!s) {
      meter.current = new RateMeter();
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      latest.current = null;
      setView(null);
      return;
    }
    const p = "progress" in s ? s.progress : undefined;
    if (p) meter.current.add(performance.now(), p.done);
    const v: View<S> = { s, speed: p ? meter.current.rate() : null, eta: p ? meter.current.eta(p.total) : null };
    latest.current = v;
    if (p && (s.phase === "sending" || s.phase === "receiving")) {
      if (!timer.current) {
        timer.current = setTimeout(() => {
          timer.current = null;
          setView(latest.current);
        }, 150);
      }
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setView(v);
  }, []);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  return [view, push] as const;
}

export function TransferProgress({ done, total, speed, eta, label }: { done: number; total: number; speed: number | null; eta: number | null; label: string }) {
  const t = useT();
  return (
    <div className="space-y-1.5">
      <ProgressBar done={done} total={total} label={label} />
      <p className="font-mono text-[11px] text-ink-soft" aria-live="off">
        {speed !== null ? `${bytes(speed)}/s` : t("Measuring speed…")}
        {eta !== null && done < total ? ` · ${t("about {time} left", { time: duration(Math.max(1, eta)) })}` : ""}
      </p>
    </div>
  );
}

/** The verification code, large, for reading aloud. */
export function VerificationCode({ code, hint }: { code: string; hint: React.ReactNode }) {
  const t = useT();
  return (
    <div className="rounded-xl border-2 border-ink bg-butter-soft p-3 text-center">
      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink-soft">{t("Verification code")}</p>
      <p className="my-1 font-mono text-4xl font-bold tracking-[0.15em] text-ink" data-testid="verification-code" aria-label={t("Verification code {code}", { code: code.split("").join(" ") })}>
        {formatCode(code)}
      </p>
      <p className="text-xs text-ink-soft">{hint}</p>
    </div>
  );
}

/** A QR code image of `text`, drawn with the site's QR encoder. */
export function QrImage({ text, alt, size = 220 }: { text: string; alt: string; size?: number }) {
  const t = useT();
  const [qr, setQr] = useState<{ text: string; url: string } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    import("qrcode")
      .then((q) => q.toDataURL(text, { margin: 1, width: 480, errorCorrectionLevel: text.length > 300 ? "L" : "M" }))
      .then((url) => !cancelled && setQr({ text, url }))
      .catch(() => !cancelled && setFailed(text));
    return () => {
      cancelled = true;
    };
  }, [text]);
  if (failed === text) return <p className="text-xs text-ink-muted">{t("This code is too long for a QR code; copy the text instead.")}</p>;
  if (!qr || qr.text !== text) return <div className="animate-pulse rounded-lg bg-cream" style={{ width: size, height: size }} aria-hidden="true" />;
  // eslint-disable-next-line @next/next/no-img-element -- generated data URL
  return <img src={qr.url} alt={alt} width={size} height={size} className="rounded-lg border-2 border-ink bg-white" style={{ imageRendering: "pixelated" }} />;
}

/** Reads a QR code with the camera (same approach as the QR Code Scanner tool). */
export function CameraScanner({ onResult, label = msg("Scan with camera") }: { onResult: (text: string) => void; label?: string }) {
  const t = useT();
  const [on, setOn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const raf = useRef(0);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    setOn(false);
  }, []);

  const start = useCallback(async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) return setError(msg("This browser can't use the camera here. Paste the code instead."));
    try {
      const [{ default: jsQR }, s] = await Promise.all([import("jsqr"), navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })]);
      stream.current = s;
      setOn(true);
      const v = video.current!;
      v.srcObject = s;
      await v.play();
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      let last = 0;
      const loop = (now: number) => {
        raf.current = requestAnimationFrame(loop);
        if (now - last < 120 || v.readyState < 2) return;
        last = now;
        const scale = Math.min(1, 960 / Math.max(v.videoWidth, v.videoHeight));
        canvas.width = Math.round(v.videoWidth * scale);
        canvas.height = Math.round(v.videoHeight * scale);
        ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const r = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
        if (r?.data) {
          navigator.vibrate?.(80);
          stop();
          onResult(r.data);
        }
      };
      raf.current = requestAnimationFrame(loop);
    } catch (e) {
      stop();
      const name = e instanceof DOMException ? e.name : "";
      setError(name === "NotAllowedError" ? msg("Camera permission was denied. Paste the code instead, or allow the camera in your browser's site settings.") : name === "NotFoundError" ? msg("No camera found. Paste the code instead.") : msg("Couldn't start the camera. Paste the code instead."));
    }
  }, [onResult, stop]);

  useEffect(() => stop, [stop]);

  return (
    <div className="space-y-2">
      <div className={on ? "relative overflow-hidden rounded-xl border-2 border-ink bg-ink" : "hidden"}>
        <video ref={video} playsInline muted className="aspect-[4/3] w-full object-cover" aria-label={t("Camera preview")} />
        <div className="pointer-events-none absolute inset-[12%] rounded-2xl border-4 border-white/80" aria-hidden="true" />
      </div>
      <SecondaryButton onClick={on ? stop : () => void start()}>
        {on ? <CameraOff size={13} /> : <Camera size={13} />} {on ? t("Stop camera") : t(label)}
      </SecondaryButton>
      {error && <Notice tone="warning">{t(error)}</Notice>}
    </div>
  );
}

/** What goes where, stated plainly. Shown on both sides. */
export function PrivacyNotes({ mode }: { mode: "relay" | "manual" }) {
  const t = useT();
  return (
    <details className="group rounded-xl border-2 border-ink bg-white p-3 text-xs text-ink shadow-chunky-sm">
      <summary className="flex cursor-pointer list-none items-center gap-2 font-display text-[12px] font-bold uppercase tracking-[0.1em]">
        <ShieldCheck size={14} aria-hidden="true" /> {t("What travels where")}
        <span className="ml-auto font-mono text-[10px] font-normal normal-case tracking-normal text-ink-muted group-open:hidden">{t("show")}</span>
      </summary>
      <ul className="mt-2 list-disc space-y-1.5 pl-4 text-ink-soft">
        <li>
          {mode === "relay"
            ? t("The file goes straight from one browser to the other over an encrypted WebRTC connection, and every piece is encrypted again (AES-256-GCM) with a key that exists only in the link, after the #, which browsers never send to any server. It never passes through a KissThePDF server; we don't run one.")
            : t("The file goes straight from one browser to the other over an encrypted WebRTC connection, and every piece is encrypted again (AES-256-GCM) with a key that exists only in the offer code. It never passes through a KissThePDF server; we don't run one.")}
        </li>
        {mode === "relay" ? (
          <li>{t("To find each other, both browsers post encrypted connection details to a few public Nostr relays that KissThePDF doesn't run. A relay can see that two IP addresses are meeting, never the file, its name or the key.")}</li>
        ) : (
          <li>{t("No relay is used: the two codes carry the connection details. Each browser still asks Google's public STUN server for its own public address.")}</li>
        )}
        <li>{t("The two devices see each other's IP address; that is how a direct connection works.")}</li>
        <li>{t("There is no TURN server, so if your networks block direct connections the transfer fails instead of being routed through someone else's server.")}</li>
        <li>{t("Both tabs must stay open until the end. Nothing is stored online, and the link stops working when the sender closes the tab.")}</li>
      </ul>
    </details>
  );
}

/** Keeps the screen awake while `active` (phones lock and pause the tab otherwise). Best effort. */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let released = false;
    navigator.wakeLock
      .request("screen")
      .then((l) => (released ? void l.release() : (lock = l)))
      .catch(() => {});
    return () => {
      released = true;
      void lock?.release().catch(() => {});
    };
  }, [active]);
}

/** Asks before leaving the page while `active`. */
export function useLeaveWarning(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [active]);
}
