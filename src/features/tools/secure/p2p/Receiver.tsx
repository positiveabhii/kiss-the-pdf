"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Download, FileDown, PlugZap, X } from "lucide-react";
import { Field, Notice, PrimaryButton, SecondaryButton, TextArea } from "@/features/tools/core/ui";
import { bytes, duration } from "@/features/tools/kit/format";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { checkSize, chooseStorage, detectCapability, type Capability, type Storage } from "./limits";
import type { ShareSecret } from "./link";
import { decodeOffer, encodeAnswer } from "./manual";
import { answerManualOffer, channelWire, joinRelayRoom, RELAYS, waitConnected, type RelayRoom } from "./rtc";
import { ReceiverSession, type ReceiverState } from "./session";
import { clearStaging, fileSystemSink, hasOpfs, hasSaveFilePicker, pickSaveTarget, stagingSink, storageFree } from "./sinks";
import { CameraScanner, PrivacyNotes, QrImage, TransferProgress, useLeaveWarning, useSessionView, useWakeLock, VerificationCode } from "./ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

const TERMINAL = new Set(["done", "rejected", "cancelled", "failed"]);

const STORAGE_LABEL: Record<Storage, string> = {
  "file-system": msg("written straight to the file you choose"),
  opfs: msg("kept in this browser's private file storage until you save it"),
  memory: msg("kept in this tab's memory until you save it"),
};

function useReceiver() {
  const t = useT();
  const [view, push] = useSessionView<ReceiverState>();
  const session = useRef<ReceiverSession | null>(null);
  const [cap] = useState<Capability>(() =>
    detectCapability({ userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints, hasSaveFilePicker: hasSaveFilePicker(), hasOpfs: hasOpfs() })
  );
  const [verdict, setVerdict] = useState<ReturnType<typeof checkSize> | null>(null);
  const [storage, setStorage] = useState<Storage | null>(null);
  const [acceptError, setAcceptError] = useState<string | null>(null);
  const [accepting, setAccepting] = useState(false);

  const attach = useCallback(
    (dc: RTCDataChannel, key: Uint8Array) => {
      const cur = session.current;
      if (cur && !TERMINAL.has(cur.current.phase)) {
        dc.close();
        return;
      }
      let s: ReceiverSession | null = null;
      const wire = channelWire(dc, { onFrame: (f) => s?.receive(f), onClose: () => s?.wireClosed() });
      s = new ReceiverSession(wire, key, (st) => {
        push(st);
        if (st.phase === "offered") {
          const v = checkSize(st.meta.size, cap);
          setVerdict(v);
          if (!v.ok) void s?.reject(v.message);
        }
      });
      session.current = s;
      setVerdict(null);
      setStorage(null);
      setAcceptError(null);
      push(s.current);
      void s.start();
    },
    [cap, push]
  );

  const accept = async () => {
    const s = session.current;
    const st = s?.current;
    if (!s || st?.phase !== "offered" || accepting) return;
    setAccepting(true);
    setAcceptError(null);
    try {
      if (cap.storage === "file-system") {
        const handle = await pickSaveTarget(st.meta.name); // first await: still inside the click
        if (!handle) return;
        setStorage("file-system");
        await s.accept(await fileSystemSink(handle));
      } else {
        await clearStaging();
        const choice = chooseStorage(st.meta.size, cap, await storageFree());
        const staged = await stagingSink(choice, st.meta);
        setStorage(staged.storage);
        await s.accept(staged.sink);
      }
    } catch (e) {
      setAcceptError(e instanceof Error ? t("Couldn't start saving: {reason}", { reason: e.message }) : t("Couldn't start saving the file."));
    } finally {
      setAccepting(false);
    }
  };

  useEffect(
    () => () => {
      void session.current?.cancel(msg("The receiver closed the page."));
      void clearStaging();
    },
    []
  );

  const phase = view?.s.phase ?? null;
  useWakeLock(phase === "receiving" || phase === "verifying");
  useLeaveWarning(phase === "receiving" || phase === "verifying" || phase === "offered");

  return {
    view,
    cap,
    verdict,
    storage,
    acceptError,
    accepting,
    attach,
    accept,
    reject: () => void session.current?.reject(msg("The receiver declined the file.")),
    cancel: () => void session.current?.cancel(msg("The receiver cancelled the transfer.")),
  };
}

type Receiver = ReturnType<typeof useReceiver>;

function TransferView({ r, waiting }: { r: Receiver; waiting: React.ReactNode }) {
  const t = useT();
  const s = r.view?.s ?? null;
  /** The size warning or refusal again, in this page's language (the stored one is what goes over the wire). */
  const sizeMessage = (size: number) => {
    const v = checkSize(size, r.cap, t);
    return v.ok ? v.warning : v.message;
  };
  return (
    <div className="space-y-3" aria-live="polite">
      {!s && waiting}
      {s?.phase === "handshake" && <p className="text-sm text-ink-soft">{t("Connected directly to the sender. Securing the connection…")}</p>}
      {s?.phase === "offered" && (
        <>
          <div className="flex items-center gap-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
            <span className="kp-tile h-10 w-10 shrink-0 bg-sky">
              <FileDown size={18} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-ink" title={s.meta.name} data-testid="offered-name">
                {s.meta.name}
              </p>
              <p className="font-mono text-[11px] text-ink-muted">
                {bytes(s.meta.size)} · {s.meta.type || t("unknown type")}
              </p>
            </div>
          </div>
          {r.verdict && !r.verdict.ok ? null : (
            <>
              <VerificationCode code={s.code} hint={t("Check that the sender sees the same code (read it out, or compare screens). Only accept if it matches.")} />
              {r.verdict?.ok && r.verdict.warning && <Notice tone="warning">{sizeMessage(s.meta.size)}</Notice>}
              <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
                <PrimaryButton onClick={() => void r.accept()} disabled={r.accepting} data-testid="accept">
                  <Check size={18} /> {r.cap.storage === "file-system" ? t("Codes match: accept and choose where to save") : t("Codes match: accept")}
                </PrimaryButton>
                <SecondaryButton onClick={r.reject}>
                  <X size={13} /> {t("Decline")}
                </SecondaryButton>
              </div>
              <p className="text-[11px] text-ink-muted">
                {t("The file will be {storage}. This browser can receive up to {size}.", { storage: t(STORAGE_LABEL[r.cap.storage]), size: bytes(r.cap.limit, 0) })}
              </p>
            </>
          )}
          {r.acceptError && <Notice tone="error">{r.acceptError}</Notice>}
        </>
      )}
      {(s?.phase === "receiving" || s?.phase === "verifying") && (
        <>
          <p className="truncate text-sm font-semibold text-ink" title={s.meta.name}>
            {s.meta.name}
          </p>
          {s.phase === "receiving" ? (
            <TransferProgress label={t("Received")} done={s.progress.done} total={s.progress.total} speed={r.view!.speed} eta={r.view!.eta} />
          ) : (
            <p className="text-sm text-ink-soft">{t("Checking the SHA-256 checksum…")}</p>
          )}
          {r.cap.mobile && <Notice tone="warning">{t("Keep this page open and in front, with the screen on, until it finishes.")}</Notice>}
          <SecondaryButton onClick={r.cancel}>
            <X size={13} /> {t("Cancel")}
          </SecondaryButton>
        </>
      )}
      {s?.phase === "done" && (
        <div className="space-y-2 rounded-xl border-2 border-ink bg-mint-soft p-3" data-testid="receiver-done">
          <p className="font-display text-sm font-bold text-ink">{t("Received and verified")}</p>
          <p className="text-xs text-ink-soft">
            {t("{size} in {time}. The SHA-256 checksum matches the sender's, and every piece passed its AES-GCM integrity check.", { size: bytes(s.meta.size), time: duration(Math.max(1, s.ms / 1000)) })}
          </p>
          {s.file ? (
            <DownloadButton primary data={s.file} fileName={s.meta.name} label={msg("Save file")} />
          ) : (
            <p className="text-xs font-semibold text-ink">
              <Download size={12} className="mr-1 inline" aria-hidden="true" />
              {t("Saved as {name} where you chose.", { name: s.meta.name })}
            </p>
          )}
          <p className="break-all font-mono text-[10px] text-ink-muted" data-testid="receiver-sha">
            SHA-256 {s.sha256}
          </p>
          {s.file && r.storage !== "memory" && <p className="text-[11px] text-ink-muted">{t("The staged copy in this browser's storage is deleted when you leave this page.")}</p>}
        </div>
      )}
      {s?.phase === "rejected" && <Notice tone={r.verdict && !r.verdict.ok ? "error" : "warning"}>{t(r.verdict && !r.verdict.ok ? r.verdict.message : s.message)}</Notice>}
      {s?.phase === "cancelled" && <Notice tone="warning">{t(s.message)}</Notice>}
      {s?.phase === "failed" && <Notice tone="error">{t(s.message)}</Notice>}
    </div>
  );
}

/** Opened from a share link: meet the sender through the public relays. */
export function RelayReceiver({ secret }: { secret: ShareSecret }) {
  const t = useT();
  const r = useReceiver();
  const { attach } = r;
  const [relays, setRelays] = useState<number | null>(null);
  const [slow, setSlow] = useState(false);
  const [issue, setIssue] = useState<null | "connect" | "relays">(null);
  const room = useRef<RelayRoom | null>(null);
  const phase = r.view?.s.phase ?? null;

  useEffect(() => {
    let gone = false;
    void clearStaging();
    // Deferred so React's development double-mount doesn't join and leave at once (trystero shares relay sockets between rooms).
    const join = setTimeout(() => {
      joinRelayRoom(secret, {
        onPeer: ({ dc }) => {
          setIssue(null);
          attach(dc, secret.key);
        },
        onPeerLeave: () => {},
        onConnectFailed: () => setIssue("connect"),
        onRelaysFailed: () => setIssue("relays"),
      }).then(
        (rm) => (gone ? rm.leave() : (room.current = rm)),
        () => setIssue("relays")
      );
    }, 50);
    const poll = setInterval(() => room.current && setRelays(room.current.relaysOpen()), 1000);
    const slowTimer = setTimeout(() => setSlow(true), 30_000);
    return () => {
      gone = true;
      clearTimeout(join);
      clearInterval(poll);
      clearTimeout(slowTimer);
      room.current?.leave();
      room.current = null;
    };
  }, [secret, attach]);

  // Free the room for the next receiver once this transfer is over (after the final message has gone out).
  useEffect(() => {
    if (!phase || !TERMINAL.has(phase)) return;
    const timer = setTimeout(() => {
      room.current?.leave();
      room.current = null;
    }, 3000);
    return () => clearTimeout(timer);
  }, [phase]);

  const waiting = (
    <div className="space-y-2">
      <p className="text-sm text-ink-soft">{t("Looking for the sender… Their tab must be open.")}</p>
      <p className="font-mono text-[11px] text-ink-muted">{relays === null ? t("Connecting to public relays…") : t("Signaling: {count} of {total} public relays reachable", { count: relays, total: RELAYS.length })}</p>
      {issue === "connect" && (
        <Notice tone="warning">
          {t("Found the sender but couldn't connect directly. Your networks may block direct connections, and no server relays the file. Try another network (a phone hotspot often works), or ask the sender to use QR / codes (no relay).")}
        </Notice>
      )}
      {issue === "relays" && <Notice tone="warning">{t("Couldn't reach the public relays from this network. Ask the sender to use QR / codes (no relay) instead.")}</Notice>}
      {slow && !issue && (
        <Notice tone="warning">
          {t("No direct connection after 30 seconds. Check that the sender's tab is still open. If it is, your networks may block direct connections: try another network, or ask the sender to use QR / codes (no relay). Still trying…")}
        </Notice>
      )}
    </div>
  );

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-3">
        <Panel title={msg("Receive a file")}>
          <TransferView r={r} waiting={waiting} />
        </Panel>
      </div>
      <div className="min-w-0 space-y-3">
        <ReceiverLimits cap={r.cap} />
        <PrivacyNotes mode="relay" />
      </div>
    </div>
  );
}

function ReceiverLimits({ cap }: { cap: Capability }) {
  const t = useT();
  return (
    <Notice>
      {rich(t("This browser can receive files up to <b>{size}</b>, {storage}.", { size: bytes(cap.limit, 0), storage: t(STORAGE_LABEL[cap.storage]) }), { b: (c) => <strong>{c}</strong> })}
      {cap.storage !== "file-system" && !cap.mobile && ` ${t("Chrome or Edge on a computer can take up to 10 GB, written straight to disk.")}`}
      {cap.mobile && ` ${t("Keep this page open and in front during the transfer.")}`}
    </Notice>
  );
}

type Answer = null | { status: "working" } | { status: "ready"; code: string } | { status: "error"; message: string } | { status: "failed" };

/** No relay: the offer code comes in by QR/paste, the answer code goes back the same way. */
export function ManualReceiver({ initialCode = "" }: { initialCode?: string }) {
  const t = useT();
  const r = useReceiver();
  const [code, setCode] = useState(initialCode);
  const [answer, setAnswer] = useState<Answer>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const phase = r.view?.s.phase ?? null;

  useEffect(() => () => pcRef.current?.close(), []);

  const makeAnswer = async (text: string) => {
    if (!text.trim()) return;
    pcRef.current?.close();
    setAnswer({ status: "working" });
    try {
      const offer = await decodeOffer(text);
      const m = await answerManualOffer(offer.sdp);
      pcRef.current = m.pc;
      setAnswer({ status: "ready", code: await encodeAnswer(m.sdp) });
      if (!(await waitConnected(m.pc, m.dc, 180_000))) {
        if (pcRef.current === m.pc) setAnswer({ status: "failed" });
        return;
      }
      r.attach(m.dc, offer.key);
    } catch (e) {
      setAnswer({ status: "error", message: e instanceof Error ? e.message : String(e) });
    }
  };

  const connected = phase !== null;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-3">
        {!connected && (
          <Panel title={msg("1. Offer code from the sender")}>
            <div className="space-y-2">
              <Field label={msg("Paste the offer code")} htmlFor="p2p-offer">
                <TextArea id="p2p-offer" rows={3} value={code} onChange={(e) => setCode(e.target.value)} placeholder="ktp-…" className="font-mono text-[11px]" spellCheck={false} />
              </Field>
              <CameraScanner
                label={msg("Scan offer QR")}
                onResult={(text) => {
                  setCode(text);
                  void makeAnswer(text);
                }}
              />
              <PrimaryButton onClick={() => void makeAnswer(code)} disabled={!code.trim() || answer?.status === "working"} data-testid="make-answer">
                <PlugZap size={18} /> {answer?.status === "working" ? t("Preparing…") : t("Create answer code")}
              </PrimaryButton>
              {answer?.status === "error" && <Notice tone="error">{t(answer.message)}</Notice>}
            </div>
          </Panel>
        )}
        {answer?.status === "ready" && !connected && (
          <Panel title={msg("2. Your answer code")} actions={<CopyButton text={answer.code} label={msg("Copy code")} />}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="shrink-0 self-center">
                <QrImage text={answer.code} alt={t("QR code of the answer")} size={230} />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-xs text-ink-soft">
                  {rich(t("On the sending device, paste this under <b>2. Answer code</b>, or click <b>Scan answer QR</b> and hold this screen up to its camera. Waiting for the sender…"), { b: (c) => <strong>{c}</strong> })}
                </p>
                <p className="max-h-24 overflow-y-auto break-all rounded-lg border-2 border-ink bg-cream p-2 font-mono text-[10px] text-ink kp-scroll" data-testid="answer-code">
                  {answer.code}
                </p>
              </div>
            </div>
          </Panel>
        )}
        {answer?.status === "failed" && (
          <Notice tone="warning">
            {t("The sender didn't connect within 3 minutes, or the networks block direct connections (no server relays the file). Put both devices on the same Wi-Fi or try a phone hotspot, then ask the sender for a new offer code.")}
          </Notice>
        )}
        {connected && (
          <Panel title={msg("Receive a file")}>
            <TransferView r={r} waiting={null} />
          </Panel>
        )}
      </div>
      <div className="min-w-0 space-y-3">
        <ReceiverLimits cap={r.cap} />
        <PrivacyNotes mode="manual" />
      </div>
    </div>
  );
}
