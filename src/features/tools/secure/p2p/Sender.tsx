"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Link2, PlugZap, QrCode, RotateCcw, X } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Field, Notice, PrimaryButton, SecondaryButton, TextArea } from "@/features/tools/core/ui";
import { bytes, duration } from "@/features/tools/kit/format";
import { CopyButton, Panel } from "@/features/tools/kit/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { FileCard } from "../VaultUi";
import { isMobile } from "./limits";
import { newShareSecret, shareLink, type ShareSecret } from "./link";
import { decodeAnswer, encodeOffer, offerLink } from "./manual";
import { applyManualAnswer, channelWire, createManualOffer, joinRelayRoom, maxFrameFor, RELAYS, waitConnected, type ManualPeer, type RelayRoom } from "./rtc";
import { SenderSession, sendBusy, type FileSource, type SenderState } from "./session";
import { CameraScanner, PrivacyNotes, QrImage, TransferProgress, useLeaveWarning, useSessionView, useWakeLock, VerificationCode } from "./ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

type Method = "link" | "codes";
type Offer = { status: "building" } | { status: "ready"; code: string; link: string } | { status: "error"; message: string };
type ManualStatus = null | { status: "connecting" } | { status: "failed" } | { status: "error"; message: string };

const ACTIVE = new Set(["handshake", "verify", "sending", "finishing"]);

function fileSource(file: File): FileSource {
  return {
    meta: { name: file.name, size: file.size, type: file.type, lastModified: file.lastModified },
    read: async (start, end) => new Uint8Array(await file.slice(start, end).arrayBuffer()),
  };
}

export default function Sender() {
  const t = useT();
  const [file, setFile] = useState<File | null>(null);
  const [secret, setSecret] = useState<ShareSecret | null>(null);
  const [method, setMethod] = useState<Method>("link");
  const [view, push] = useSessionView<SenderState>();
  const session = useRef<SenderSession | null>(null);
  const [deliveries, setDeliveries] = useState(0);
  const [relays, setRelays] = useState<number | null>(null);
  const [relayIssue, setRelayIssue] = useState<null | "connect" | "relays">(null);
  const manual = useRef<(ManualPeer & { key: Uint8Array }) | null>(null);
  const [offer, setOffer] = useState<Offer | null>(null);
  const [answer, setAnswer] = useState("");
  const [manualStatus, setManualStatus] = useState<ManualStatus>(null);
  /** The current offer code has been used for a connection (one connection per offer). */
  const [manualUsed, setManualUsed] = useState(false);
  const [mobile] = useState(() => isMobile({ userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints }));

  const phase = view?.s.phase ?? null;
  const active = phase !== null && ACTIVE.has(phase);
  useWakeLock(active);
  useLeaveWarning(active || (!!file && method === "link"));

  /** A direct connection exists: run the protocol on it, unless a transfer is already running. */
  const attach = useCallback(
    (pc: RTCPeerConnection, dc: RTCDataChannel, key: Uint8Array) => {
      const cur = session.current;
      if (!file || (cur && ACTIVE.has(cur.current.phase))) {
        sendBusy(channelWire(dc, { onFrame: () => {}, onClose: () => {} }));
        return;
      }
      let s: SenderSession | null = null;
      const wire = channelWire(dc, { onFrame: (f) => s?.receive(f), onClose: () => s?.wireClosed() });
      s = new SenderSession(wire, key, fileSource(file), (st) => {
        push(st);
        if (st.phase === "done") setDeliveries((n) => n + 1);
      }, { maxFrame: maxFrameFor(pc) });
      session.current = s;
      setRelayIssue(null);
      push(s.current);
    },
    [file, push]
  );

  // Link method: wait in the relay room for the receiver.
  useEffect(() => {
    if (!file || !secret || method !== "link") return;
    let room: RelayRoom | null = null;
    let gone = false;
    // Deferred so React's development double-mount doesn't join and leave at once (trystero shares relay sockets between rooms).
    const join = setTimeout(() => {
      joinRelayRoom(secret, {
        onPeer: ({ pc, dc }) => attach(pc, dc, secret.key),
        onPeerLeave: () => {},
        onConnectFailed: () => setRelayIssue("connect"),
        onRelaysFailed: () => setRelayIssue("relays"),
      }).then(
        (r) => (gone ? r.leave() : (room = r)),
        () => setRelayIssue("relays")
      );
    }, 50);
    const poll = setInterval(() => room && setRelays(room.relaysOpen()), 1000);
    return () => {
      gone = true;
      clearTimeout(join);
      clearInterval(poll);
      room?.leave();
      setRelays(null);
    };
  }, [file, secret, method, attach]);

  // Leaving the page or choosing another file ends everything.
  useEffect(
    () => () => {
      void session.current?.cancel(msg("The sender closed the page."));
      manual.current?.pc.close();
    },
    []
  );

  const reset = () => {
    void session.current?.cancel(msg("The sender stopped sharing."));
    session.current = null;
    manual.current?.pc.close();
    manual.current = null;
    push(null);
    setFile(null);
    setSecret(null);
    setOffer(null);
    setAnswer("");
    setManualStatus(null);
    setManualUsed(false);
    setRelayIssue(null);
    setDeliveries(0);
    setMethod("link");
  };

  const pick = (f: File) => {
    setFile(f);
    setSecret(newShareSecret());
  };

  const buildOffer = async () => {
    manual.current?.pc.close();
    manual.current = null;
    setManualStatus(null);
    setManualUsed(false);
    setAnswer("");
    setOffer({ status: "building" });
    try {
      const key = newShareSecret().key;
      const m = await createManualOffer();
      manual.current = { ...m, key };
      const code = await encodeOffer(key, m.sdp);
      setOffer({ status: "ready", code, link: offerLink(location.origin, location.pathname, code) });
    } catch (e) {
      setOffer({ status: "error", message: e instanceof Error ? e.message : msg("The browser couldn't create a connection offer.") });
    }
  };

  const chooseMethod = (m: Method) => {
    if (active) return;
    setMethod(m);
    setRelayIssue(null);
    if (m === "codes") void buildOffer();
    else {
      manual.current?.pc.close();
      manual.current = null;
      setOffer(null);
    }
  };

  const connectAnswer = async (text: string) => {
    const m = manual.current;
    if (!m || !text.trim()) return;
    setManualStatus({ status: "connecting" });
    try {
      await applyManualAnswer(m.pc, await decodeAnswer(text));
    } catch (e) {
      setManualStatus({ status: "error", message: e instanceof Error ? e.message : String(e) });
      return;
    }
    if (!(await waitConnected(m.pc, m.dc, 30_000))) return setManualStatus({ status: "failed" });
    setManualStatus(null);
    setManualUsed(true);
    attach(m.pc, m.dc, m.key);
  };

  if (!file || !secret) {
    return (
      <div className="space-y-3">
        <FileDropZone accept="" onFiles={(f) => f[0] && pick(f[0])} title={msg("Choose a file to send")} formatsLabel={msg("Any file type, any size · Goes straight to the other device")} />
        <PrivacyNotes mode="relay" />
      </div>
    );
  }

  const link = shareLink(location.origin, location.pathname, secret);
  const s = view?.s ?? null;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-3">
        <FileCard file={file} onClear={reset} note={file.type || t("unknown type")} />
        <SegmentedControl
          size="sm"
          value={method}
          onChange={chooseMethod}
          label={msg("How to connect")}
          options={[
            { value: "link", label: msg("Link (public relays)"), icon: <Link2 size={14} /> },
            { value: "codes", label: msg("QR / codes (no relay)"), icon: <QrCode size={14} /> },
          ]}
        />
        {method === "link" ? (
          <Panel title={msg("Share this link")} actions={<CopyButton text={link} label={msg("Copy link")} />}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
              <div className="shrink-0 self-center">
                <QrImage text={link} alt={t("QR code of the share link")} size={150} />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <p className="break-all rounded-lg border-2 border-ink bg-cream p-2 font-mono text-[11px] text-ink" data-testid="share-link">
                  {link}
                </p>
                <p className="text-xs text-ink-soft">
                  {t("Open it on the other device, or scan the QR code, while this tab stays open. Anyone with the link can ask for the file, so send it only to the receiver; you will both see a code to compare first.")}
                </p>
                <p className="font-mono text-[11px] text-ink-muted" aria-live="polite">
                  {relays === null ? t("Connecting to public relays…") : t("Signaling: {count} of {total} public relays reachable", { count: relays, total: RELAYS.length })}
                </p>
              </div>
            </div>
          </Panel>
        ) : (
          <OfferPanel offer={offer} used={manualUsed} busy={active} onNew={() => void buildOffer()} />
        )}
      </div>

      <div className="min-w-0 space-y-3">
        {method === "codes" && offer?.status === "ready" && !manualUsed && (
          <AnswerPanel answer={answer} setAnswer={setAnswer} status={manualStatus} onConnect={connectAnswer} onRetry={() => void buildOffer()} />
        )}
        <Panel title={msg("Transfer")}>
          <div className="space-y-3" aria-live="polite">
            {!s && (
              <p className="text-sm text-ink-soft">
                {method === "link"
                  ? t("Waiting for the receiver to open the link. Keep this tab open.")
                  : t("Waiting for the receiver's answer code. Keep this tab open.")}
              </p>
            )}
            {s?.phase === "handshake" && <p className="text-sm text-ink-soft">{t("The receiver connected directly. Securing the connection…")}</p>}
            {s?.phase === "verify" && (
              <>
                <VerificationCode code={s.code} hint={t("The receiver sees a code too. Check that both are the same, then they click Accept. If they differ, click Cancel.")} />
                <p className="text-xs text-ink-soft">{t("Waiting for the receiver to accept {name}…", { name: file.name })}</p>
              </>
            )}
            {(s?.phase === "sending" || s?.phase === "finishing") && (
              <TransferProgress label={s.phase === "sending" ? t("Delivered") : t("Waiting for the receiver to verify")} done={s.progress.done} total={s.progress.total} speed={view!.speed} eta={view!.eta} />
            )}
            {s && ACTIVE.has(s.phase) && (
              <SecondaryButton onClick={() => void session.current?.cancel(msg("The sender cancelled the transfer."))}>
                <X size={13} /> {t("Cancel")}
              </SecondaryButton>
            )}
            {s?.phase === "done" && (
              <div className="space-y-2 rounded-xl border-2 border-ink bg-mint-soft p-3" data-testid="sender-done">
                <p className="font-display text-sm font-bold text-ink">{t("Delivered and verified")}</p>
                <p className="text-xs text-ink-soft">
                  {t("The receiver got all {size} in {time} and confirmed the SHA-256 checksum matches.", { size: bytes(file.size), time: duration(Math.max(1, s.ms / 1000)) })}
                  {deliveries > 1 ? ` ${t("Delivered {count} times from this tab.", { count: deliveries })}` : ""}
                </p>
                <p className="break-all font-mono text-[10px] text-ink-muted">SHA-256 {s.sha256}</p>
              </div>
            )}
            {s?.phase === "rejected" && <Notice tone="warning">{t(s.message)}</Notice>}
            {s?.phase === "cancelled" && <Notice tone="warning">{t(s.message)}</Notice>}
            {s?.phase === "failed" && <Notice tone="error">{t(s.message)}</Notice>}
            {s && !ACTIVE.has(s.phase) && (
              <p className="text-xs text-ink-soft">
                {method === "link" ? t("The link still works while this tab is open, so the same or another device can open it again.") : t("To send again with codes, create a new offer code (each offer code connects once).")}
              </p>
            )}
            {relayIssue === "connect" && !active && (
              <Notice tone="warning">
                {t("A device opened the link but couldn't connect directly. Your networks may block direct connections, and no server relays the file. Try another network (a phone hotspot often works) or the QR / codes method.")}
              </Notice>
            )}
            {relayIssue === "relays" && (
              <Notice tone="warning">{t("Couldn't reach the public relays from this network. Use QR / codes (no relay) instead.")}</Notice>
            )}
          </div>
        </Panel>
        {mobile && <Notice tone="warning">{t("Keep this page open and in front, with the screen on, until the transfer finishes. Phones pause background tabs.")}</Notice>}
        <div className="flex flex-wrap gap-2">
          <SecondaryButton onClick={reset}>
            <RotateCcw size={13} /> {t("Send a different file")}
          </SecondaryButton>
        </div>
        <PrivacyNotes mode={method === "link" ? "relay" : "manual"} />
      </div>
    </div>
  );
}

function OfferPanel({ offer, used, busy, onNew }: { offer: Offer | null; used: boolean; busy: boolean; onNew: () => void }) {
  const t = useT();
  if (!offer || offer.status === "building") {
    return (
      <Panel title={msg("1. Offer code")}>
        <p className="text-sm text-ink-soft">{t("Preparing the offer (finding this device's network addresses)…")}</p>
      </Panel>
    );
  }
  if (offer.status === "error") {
    return (
      <Panel title={msg("1. Offer code")}>
        <div className="space-y-2">
          <Notice tone="error">{t(offer.message)}</Notice>
          <SecondaryButton onClick={onNew}>{t("Try again")}</SecondaryButton>
        </div>
      </Panel>
    );
  }
  if (used) {
    return (
      <Panel title={msg("Connected with codes")}>
        <div className="space-y-2">
          <p className="text-sm text-ink-soft">{t("This offer code has been used. Each offer code connects one device once.")}</p>
          <SecondaryButton onClick={onNew} disabled={busy}>
            <QrCode size={13} /> {t("New offer code")}
          </SecondaryButton>
        </div>
      </Panel>
    );
  }
  return (
    <Panel title={msg("1. Offer code")} actions={<CopyButton text={offer.code} label={msg("Copy code")} />}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="shrink-0 self-center">
          <QrImage text={offer.link} alt={t("QR code of the offer")} size={230} />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-xs text-ink-soft">
            {rich(t("On the receiving device, scan this QR code with the camera (it opens this page), or open this page, choose <b>Receive with a code</b> and paste the code."), { b: (c) => <strong>{c}</strong> })}
          </p>
          <p className="max-h-24 overflow-y-auto break-all rounded-lg border-2 border-ink bg-cream p-2 font-mono text-[10px] text-ink kp-scroll" data-testid="offer-code">
            {offer.code}
          </p>
          <CopyButton text={offer.link} label={msg("Copy as link")} />
        </div>
      </div>
    </Panel>
  );
}

function AnswerPanel({
  answer,
  setAnswer,
  status,
  onConnect,
  onRetry,
}: {
  answer: string;
  setAnswer: (v: string) => void;
  status: ManualStatus;
  onConnect: (text: string) => void;
  onRetry: () => void;
}) {
  const t = useT();
  return (
    <Panel title={msg("2. Answer code")}>
      <div className="space-y-2">
        <Field label={msg("Paste the answer code from the receiving device")} htmlFor="p2p-answer">
          <TextArea id="p2p-answer" rows={2} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="ktp-…" className="font-mono text-[11px]" spellCheck={false} />
        </Field>
        <div className="grid gap-2 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start">
          <CameraScanner
            label={msg("Scan answer QR")}
            onResult={(text) => {
              setAnswer(text);
              onConnect(text);
            }}
          />
          <PrimaryButton onClick={() => onConnect(answer)} disabled={!answer.trim() || status?.status === "connecting"}>
            <PlugZap size={18} /> {status?.status === "connecting" ? t("Connecting…") : t("Connect")}
          </PrimaryButton>
        </div>
        {status?.status === "error" && <Notice tone="error">{t(status.message)}</Notice>}
        {status?.status === "failed" && (
          <Notice tone="warning">
            {rich(t("Couldn't connect directly within 30 seconds. The two networks probably block direct connections, and no server relays the file. Put both devices on the same Wi-Fi or try a phone hotspot, then <b>create a new offer code</b>."), {
              b: (c) => (
                <button type="button" className="font-bold underline" onClick={onRetry}>
                  {c}
                </button>
              ),
            })}
          </Notice>
        )}
      </div>
    </Panel>
  );
}
