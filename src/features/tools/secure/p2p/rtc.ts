/**
 * Getting two browsers connected, and turning the connection into a `Wire`.
 *
 * Relay mode: both join a trystero room over public Nostr relays (not run by
 * KissThePDF). trystero encrypts its signaling with a password derived from
 * the link key, so the relays only see that two clients meet, never the SDP
 * contents, the file or the key. Once trystero's WebRTC connection is up, both
 * sides open our own pre-negotiated data channel on it (fixed id, so no extra
 * signaling) and announce that over a tiny trystero action, so neither side
 * sends before the other's channel exists.
 *
 * Manual mode: our own RTCPeerConnection; the offer and answer travel as codes
 * (manual.ts) with ICE gathering completed first.
 *
 * Only public STUN (Google) is used to learn each side's public address. There
 * is no TURN server, so file data never goes through any relay: if the
 * networks block a direct connection, it fails and the page says so.
 * Browser-only.
 */
import { signalingPassword } from "./crypto";
import type { ShareSecret } from "./link";
import { DEFAULT_MAX_FRAME, type Wire } from "./session";
import { msg } from "@/i18n/msg";

export const ICE_SERVERS: RTCIceServer[] = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];

/**
 * Public Nostr relays used only to exchange encrypted connection details.
 * Chosen from trystero's default list for being widely used and reachable;
 * several, so one or two being down doesn't matter.
 */
export const RELAYS = [
  "wss://relay.primal.net",
  "wss://relay.nostr.net",
  "wss://relay.snort.social",
  "wss://nostr-01.yakihonne.com",
  "wss://relay.nostr.com",
  "wss://bucket.coracle.social",
  "wss://nostrelay.circum.space",
];

const APP_ID = "kissthepdf.space/p2p-file-transfer";
const CHANNEL_ID = 42;
const CHANNEL_LABEL = "kissthepdf-file";
const LOW_WATER = 1024 * 1024;

export function openFileChannel(pc: RTCPeerConnection): RTCDataChannel {
  const dc = pc.createDataChannel(CHANNEL_LABEL, { negotiated: true, id: CHANNEL_ID, ordered: true });
  dc.binaryType = "arraybuffer";
  dc.bufferedAmountLowThreshold = LOW_WATER;
  return dc;
}

/** Largest frame both sides accept (SCTP max-message-size), capped at 64 KB. */
export function maxFrameFor(pc: RTCPeerConnection): number {
  const m = pc.sctp?.maxMessageSize;
  return m && Number.isFinite(m) && m > 0 ? Math.min(DEFAULT_MAX_FRAME, m) : DEFAULT_MAX_FRAME;
}

/** Wraps a data channel. `onFrame` and `onClose` are wired by the caller. */
export function channelWire(dc: RTCDataChannel, handlers: { onFrame: (f: Uint8Array) => void; onClose: () => void }): Wire {
  let closed = false;
  const closeOnce = () => {
    if (closed) return;
    closed = true;
    handlers.onClose();
  };
  dc.addEventListener("message", (e) => {
    if (e.data instanceof ArrayBuffer) handlers.onFrame(new Uint8Array(e.data));
  });
  dc.addEventListener("close", closeOnce);
  dc.addEventListener("error", closeOnce);
  return {
    send(frame) {
      if (dc.readyState === "open") dc.send(frame as Uint8Array<ArrayBuffer>);
    },
    bufferedAmount: () => dc.bufferedAmount,
    waitForDrain: () =>
      new Promise<void>((resolve) => {
        if (dc.readyState !== "open" || dc.bufferedAmount <= dc.bufferedAmountLowThreshold) return resolve();
        const done = () => {
          dc.removeEventListener("bufferedamountlow", done);
          dc.removeEventListener("close", done);
          clearInterval(poll);
          resolve();
        };
        // Some browsers occasionally skip the event; poll as a fallback.
        const poll = setInterval(() => (dc.readyState !== "open" || dc.bufferedAmount <= dc.bufferedAmountLowThreshold) && done(), 250);
        dc.addEventListener("bufferedamountlow", done);
        dc.addEventListener("close", done);
      }),
    close() {
      try {
        dc.close();
      } catch {
        // already closed
      }
      closeOnce();
    },
  };
}

export function whenOpen(dc: RTCDataChannel): Promise<void> {
  return new Promise((resolve, reject) => {
    if (dc.readyState === "open") return resolve();
    dc.addEventListener("open", () => resolve(), { once: true });
    dc.addEventListener("close", () => reject(new Error(msg("The connection closed before it opened."))), { once: true });
  });
}

// ---- relay mode ---------------------------------------------------------------

export type RelayPeer = { peerId: string; pc: RTCPeerConnection; dc: RTCDataChannel };

export type RelayHandlers = {
  /** Both channels exist and ours is open: safe to start the protocol. */
  onPeer: (peer: RelayPeer) => void;
  onPeerLeave: (peerId: string) => void;
  /** Signaling reached a peer but no direct connection could be made. */
  onConnectFailed: () => void;
  /** None of the relays could be used. */
  onRelaysFailed: () => void;
};

export type RelayRoom = {
  leave: () => void;
  /** How many relay sockets are open right now, of RELAYS.length. */
  relaysOpen: () => number;
};

export async function joinRelayRoom(secret: ShareSecret, handlers: RelayHandlers): Promise<RelayRoom> {
  const [{ joinRoom, getRelaySockets }, password] = await Promise.all([import("trystero"), signalingPassword(secret.key)]);
  const room = joinRoom(
    {
      appId: APP_ID,
      password,
      identity: "none", // nothing stored in IndexedDB
      // No maxUsers: a seat held by a closed tab would block the next receiver until it times out.
      // The sender serves one receiver at a time and tells any other that it is busy.
      relayConfig: { urls: RELAYS },
      rtcConfig: { iceServers: ICE_SERVERS },
    },
    secret.roomId
  );
  const ready = room.makeAction<string>("ktp-ready");
  const channels = new Map<string, RTCDataChannel>();
  const peerReady = new Set<string>();
  const started = new Set<string>();
  let left = false;

  const maybeStart = (peerId: string) => {
    const dc = channels.get(peerId);
    const pc = room.getPeers()[peerId]?.connection;
    if (left || !dc || !pc || !peerReady.has(peerId) || started.has(peerId)) return;
    started.add(peerId);
    whenOpen(dc).then(
      () => handlers.onPeer({ peerId, pc, dc }),
      () => handlers.onPeerLeave(peerId)
    );
  };

  room.onPeerJoin(({ peerId }) => {
    const pc = room.getPeers()[peerId]?.connection;
    if (!pc || channels.has(peerId)) return;
    channels.set(peerId, openFileChannel(pc));
    void ready.send("1", { target: peerId }).catch(() => {});
    maybeStart(peerId);
  });
  ready.onMessage((_, { peerId }) => {
    peerReady.add(peerId);
    maybeStart(peerId);
  });
  room.onPeerLeave(({ peerId }) => {
    channels.get(peerId)?.close();
    channels.delete(peerId);
    peerReady.delete(peerId);
    started.delete(peerId);
    handlers.onPeerLeave(peerId);
  });
  room.onError((e) => {
    if (e.code === "peer-connect-failed") handlers.onConnectFailed();
    else if (e.code === "relay-failed") handlers.onRelaysFailed();
  });

  return {
    leave: () => {
      left = true;
      for (const dc of channels.values()) dc.close();
      void room.leave().catch(() => {});
    },
    relaysOpen: () => {
      const sockets = getRelaySockets();
      return RELAYS.filter((u) => sockets[u]?.readyState === 1).length;
    },
  };
}

// ---- manual mode ---------------------------------------------------------------

/** Waits until ICE gathering completes (or `ms` passes) and returns the full SDP. */
async function gathered(pc: RTCPeerConnection, ms = 6000): Promise<string> {
  if (pc.iceGatheringState !== "complete") {
    await new Promise<void>((resolve) => {
      const t = setTimeout(done, ms);
      function done() {
        clearTimeout(t);
        pc.removeEventListener("icegatheringstatechange", check);
        resolve();
      }
      function check() {
        if (pc.iceGatheringState === "complete") done();
      }
      pc.addEventListener("icegatheringstatechange", check);
    });
  }
  const sdp = pc.localDescription?.sdp;
  if (!sdp) throw new Error(msg("The browser didn't produce a connection offer."));
  return sdp;
}

export type ManualPeer = { pc: RTCPeerConnection; dc: RTCDataChannel };

/** Sender: a peer connection with our channel, and its complete offer. */
export async function createManualOffer(): Promise<ManualPeer & { sdp: string }> {
  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  const dc = openFileChannel(pc);
  await pc.setLocalDescription(await pc.createOffer());
  return { pc, dc, sdp: await gathered(pc) };
}

/** Receiver: applies the offer and returns its complete answer. */
export async function answerManualOffer(offerSdp: string): Promise<ManualPeer & { sdp: string }> {
  const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
  const dc = openFileChannel(pc);
  await pc.setRemoteDescription({ type: "offer", sdp: offerSdp });
  await pc.setLocalDescription(await pc.createAnswer());
  return { pc, dc, sdp: await gathered(pc) };
}

/** Sender: applies the receiver's answer. */
export async function applyManualAnswer(pc: RTCPeerConnection, answerSdp: string): Promise<void> {
  await pc.setRemoteDescription({ type: "answer", sdp: answerSdp });
}

/** Resolves true when the connection is up, false when it fails or `ms` passes first. */
export function waitConnected(pc: RTCPeerConnection, dc: RTCDataChannel, ms: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (dc.readyState === "open") return resolve(true);
    const finish = (ok: boolean) => {
      clearTimeout(t);
      dc.removeEventListener("open", onOpen);
      pc.removeEventListener("connectionstatechange", onState);
      resolve(ok);
    };
    const onOpen = () => finish(true);
    const onState = () => pc.connectionState === "failed" && finish(false);
    const t = setTimeout(() => finish(false), ms);
    dc.addEventListener("open", onOpen);
    pc.addEventListener("connectionstatechange", onState);
  });
}
