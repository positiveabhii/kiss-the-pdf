/**
 * The transfer protocol of the P2P file transfer, independent of how the two
 * browsers got connected (public relays or pasted codes). It runs over any
 * ordered, reliable message pipe (`Wire`): in the browser an RTCDataChannel,
 * in the tests a pair of in-memory queues.
 *
 * Frames (first byte = type):
 *   handshake, plain:  COMMIT r→s [1][v][SHA-256 commitment]
 *                      HELLO  s→r [2][v][sender public key]
 *                      REVEAL r→s [3][v][receiver public key]
 *                      CANCEL either [4][v]{message?}  (plain, so it jumps
 *                        the queue of chunks still being written; the
 *                        data channel's DTLS already guarantees it comes
 *                        from the connected device, and all it can do is stop)
 *                      BUSY   s→r [5][v]  (already sending to someone else)
 *   then AES-GCM sealed (see crypto.ts), body JSON unless noted:
 *                      META   s→r {name,size,type,lastModified}
 *                      ACCEPT r→s {}           REJECT r→s {message}
 *                      CHUNK  s→r raw bytes    ACK    r→s {bytes}
 *                      DONE   s→r {bytes,sha256}
 *                      RESULT r→s {ok,message?}
 *
 * Integrity: each chunk is authenticated with its position (the implicit frame
 * counter), so nothing can be dropped, repeated or reordered unnoticed; DONE
 * (also authenticated) carries the byte count and the SHA-256 of the whole
 * file, which the receiver recomputes, so truncation is caught too. The
 * receiver reports the result and the sender only says "delivered" after a
 * RESULT that says so.
 *
 * Flow control: the sender reads the file in 1 MB slices, keeps at most
 * WINDOW bytes unacknowledged (the receiver ACKs after its writes finish) and
 * waits for the data channel's buffer to drain above HIGH_WATER, so neither
 * side holds more than a few MB in memory.
 */
import { concatBytes, fromUtf8, toHex, utf8 } from "../bytes";
import { Sha256 } from "../sha";
import {
  COMMIT_BYTES,
  DIRECTION,
  PUBLIC_KEY_BYTES,
  TAG_BYTES,
  checkCommitment,
  commitment,
  deriveSession,
  newEphemeral,
  open,
  seal,
  type Ephemeral,
  type Role,
  type Session,
} from "./crypto";
import { msg } from "@/i18n/msg";

export const VERSION = 1;

export const T = {
  COMMIT: 1,
  HELLO: 2,
  REVEAL: 3,
  CANCEL: 4,
  BUSY: 5,
  META: 0x10,
  ACCEPT: 0x11,
  REJECT: 0x12,
  CHUNK: 0x20,
  ACK: 0x21,
  DONE: 0x22,
  RESULT: 0x23,
} as const;

const MB = 1024 ** 2;
export const READ_BLOCK = 1 * MB;
export const WINDOW = 16 * MB;
export const ACK_EVERY = 1 * MB;
export const HIGH_WATER = 4 * MB;
/** Largest frame we send: safe for every browser's SCTP max-message-size (Safari advertises 64 KB). */
export const DEFAULT_MAX_FRAME = 64 * 1024;

/** An ordered, reliable message pipe (an RTCDataChannel in the browser). */
export interface Wire {
  send(frame: Uint8Array): void;
  bufferedAmount(): number;
  /** Resolves when the outgoing buffer has drained below its low-water mark, or the wire closed. */
  waitForDrain(): Promise<void>;
  close(): void;
}

export type FileMeta = { name: string; size: number; type: string; lastModified: number };

/** Where the receiver writes. */
export interface Sink {
  write(chunk: Uint8Array): Promise<void>;
  /** Finishes the file. Returns it when the bytes live in the page (OPFS or memory), null when already saved to disk. */
  close(): Promise<File | null>;
  abort(): Promise<void>;
}

export interface FileSource {
  meta: FileMeta;
  read(start: number, end: number): Promise<Uint8Array>;
}

export type Progress = { done: number; total: number };

export type SenderState =
  | { phase: "handshake" }
  | { phase: "verify"; code: string }
  | { phase: "sending"; code: string; progress: Progress }
  | { phase: "finishing"; code: string; progress: Progress }
  | { phase: "done"; code: string; sha256: string; ms: number }
  | { phase: "rejected"; message: string }
  | { phase: "cancelled"; byPeer: boolean; message: string }
  | { phase: "failed"; message: string };

export type ReceiverState =
  | { phase: "handshake" }
  | { phase: "offered"; code: string; meta: FileMeta }
  | { phase: "receiving"; code: string; meta: FileMeta; progress: Progress }
  | { phase: "verifying"; code: string; meta: FileMeta }
  | { phase: "done"; meta: FileMeta; sha256: string; file: File | null; ms: number }
  | { phase: "rejected"; message: string }
  | { phase: "cancelled"; byPeer: boolean; message: string }
  | { phase: "failed"; message: string };

const TERMINAL = new Set(["done", "rejected", "cancelled", "failed"]);

export class ProtocolError extends Error {}

/** Sender side, when a second receiver connects mid-transfer: tell it, then hang up. */
export function sendBusy(wire: Wire) {
  wire.send(Uint8Array.of(T.BUSY, VERSION));
  setTimeout(() => wire.close(), 500);
}

/** Strips characters that aren't allowed in file names on common systems; never empty. */
export function sanitizeFileName(name: unknown): string {
  const raw = typeof name === "string" ? name : "";
  let s = raw.replace(/[\u0000-\u001f\u007f<>:"/\\|?*]/g, "_").replace(/^[\s.]+|[\s.]+$/g, "");
  if (s.length > 200) {
    const dot = s.lastIndexOf(".");
    const ext = dot > 0 && s.length - dot <= 16 ? s.slice(dot) : "";
    s = s.slice(0, 200 - ext.length) + ext;
  }
  return s || "received-file";
}

/** Validates the sender's announcement. Throws ProtocolError when it is unusable. */
export function parseMeta(v: unknown): FileMeta {
  if (!v || typeof v !== "object") throw new ProtocolError(msg("The sender's file details were malformed."));
  const o = v as Record<string, unknown>;
  if (typeof o.size !== "number" || !Number.isSafeInteger(o.size) || o.size < 0) throw new ProtocolError(msg("The sender announced an invalid file size."));
  const type = typeof o.type === "string" && o.type.length <= 200 && /^[\w.+-]+\/[\w.+-]+(\s*;.*)?$/.test(o.type) ? o.type : "";
  const lastModified = typeof o.lastModified === "number" && Number.isFinite(o.lastModified) ? o.lastModified : Date.now();
  return { name: sanitizeFileName(o.name), size: o.size, type, lastModified };
}

const json = (v: unknown) => utf8(JSON.stringify(v));
const parseJson = (b: Uint8Array): Record<string, unknown> => {
  try {
    const v = JSON.parse(fromUtf8(b));
    return v && typeof v === "object" ? v : {};
  } catch {
    throw new ProtocolError(msg("The other device sent a malformed message."));
  }
};

const now = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

/** Shared plumbing: handshake state, sealed frames, ordered processing. */
abstract class Peer<S extends { phase: string }> {
  protected eph: Promise<Ephemeral> = newEphemeral();
  protected session: Session | null = null;
  private sendCounter = 0;
  private recvCounter = 0;
  private queue: Promise<void> = Promise.resolve();
  private sendChain: Promise<void> = Promise.resolve();
  protected wireGone = false;
  protected state: S;

  constructor(
    protected readonly role: Role,
    protected readonly wire: Wire,
    protected readonly linkKey: Uint8Array,
    private readonly onState: (s: S) => void,
    initial: S
  ) {
    this.state = initial;
  }

  get current(): S {
    return this.state;
  }

  protected get finished() {
    return TERMINAL.has(this.state.phase);
  }

  protected set(s: S) {
    this.state = s;
    this.onState(s);
  }

  /** Feed every incoming message here, in order. */
  receive(frame: Uint8Array) {
    if (frame[0] === T.CANCEL) return void this.peerCancelled(frame.subarray(2));
    this.queue = this.queue.then(() => (this.finished ? undefined : this.handleRaw(frame))).catch((e) => this.fail(e));
  }

  /** Call when the underlying channel closes. */
  wireClosed() {
    this.wireGone = true;
    this.queue = this.queue.then(() => {
      if (!this.finished) this.onLost();
    });
  }

  protected abstract onLost(): void;
  protected abstract handle(type: number, body: Uint8Array): Promise<void>;
  protected abstract cleanup(): Promise<void>;

  private async handleRaw(frame: Uint8Array) {
    if (frame.length < 1) throw new ProtocolError(msg("Empty message."));
    const type = frame[0];
    if (type < 0x10) {
      if (frame[1] !== VERSION) throw new ProtocolError(msg("The other device runs a different version of this tool. Reload both pages and try again."));
      return this.handle(type, frame.subarray(2));
    }
    if (!this.session) throw new ProtocolError(msg("Encrypted message before the key exchange."));
    const peerDir = DIRECTION[this.role === "sender" ? "receiver" : "sender"];
    let body: Uint8Array;
    try {
      body = await open(this.session.key, peerDir, this.recvCounter++, type, frame.subarray(1));
    } catch {
      throw new ProtocolError(msg("A piece of data failed its integrity check, so the transfer was stopped. Nothing was saved. Try again."));
    }
    return this.handle(type, body);
  }

  private async peerCancelled(body: Uint8Array) {
    if (this.finished) return;
    let message: string = msg("The other device cancelled the transfer.");
    try {
      const m = parseJson(body);
      if (typeof m.message === "string" && m.message.length < 300) message = m.message;
    } catch {
      // keep the default
    }
    this.set({ phase: "cancelled", byPeer: true, message } as unknown as S);
    await this.cleanup().catch(() => {});
    setTimeout(() => this.wire.close(), 250);
  }

  protected sendPlain(type: number, body: Uint8Array) {
    this.wire.send(concatBytes(Uint8Array.of(type, VERSION), body));
  }

  /** Encrypts and sends in strict call order (the counter is part of every frame's IV). */
  protected sendSealed(type: number, body: Uint8Array): Promise<void> {
    const p = this.sendChain.then(async () => {
      if (!this.session) throw new ProtocolError(msg("No session key yet."));
      const sealed = await seal(this.session.key, DIRECTION[this.role], this.sendCounter++, type, body);
      this.wire.send(concatBytes(Uint8Array.of(type), sealed));
    });
    this.sendChain = p.catch(() => {});
    return p;
  }

  protected async fail(e: unknown) {
    if (this.finished) return;
    const message = e instanceof ProtocolError ? e.message : e instanceof Error ? e.message : String(e);
    await this.cleanup().catch(() => {});
    this.set({ phase: "failed", message } as unknown as S);
    this.wire.close();
  }

  /** Stop from this side. Tells the other device when possible. */
  async cancel(message: string = msg("The other device cancelled the transfer.")) {
    if (this.finished) return;
    this.set({ phase: "cancelled", byPeer: false, message: msg("You cancelled the transfer.") } as unknown as S);
    try {
      this.sendPlain(T.CANCEL, json({ message }));
    } catch {
      // already closed
    }
    await this.cleanup().catch(() => {});
    setTimeout(() => this.wire.close(), 250);
  }
}

export class SenderSession extends Peer<SenderState> {
  private commit: Uint8Array | null = null;
  private acked = 0;
  private sent = 0;
  private ackWaiters: (() => void)[] = [];
  private started = 0;
  private sha = "";
  private readonly maxPayload: number;

  constructor(
    wire: Wire,
    linkKey: Uint8Array,
    private readonly file: FileSource,
    onState: (s: SenderState) => void,
    opts: { maxFrame?: number } = {}
  ) {
    super("sender", wire, linkKey, onState, { phase: "handshake" });
    this.maxPayload = Math.max(1024, (opts.maxFrame ?? DEFAULT_MAX_FRAME) - 1 - TAG_BYTES);
  }

  private get code() {
    return this.session?.code ?? "";
  }

  protected async handle(type: number, body: Uint8Array) {
    switch (type) {
      case T.COMMIT: {
        if (this.commit || body.length !== COMMIT_BYTES) throw new ProtocolError(msg("Unexpected key commitment."));
        this.commit = body.slice();
        this.sendPlain(T.HELLO, (await this.eph).publicKey);
        return;
      }
      case T.REVEAL: {
        if (!this.commit || this.session || body.length !== PUBLIC_KEY_BYTES) throw new ProtocolError(msg("Unexpected key."));
        if (!(await checkCommitment(body, this.commit))) throw new ProtocolError(msg("The other device's key didn't match its commitment. Someone may be interfering; the transfer was stopped."));
        const eph = await this.eph;
        this.session = await deriveSession(eph, eph.publicKey, body.slice(), this.linkKey);
        const { name, size, type: mime, lastModified } = this.file.meta;
        await this.sendSealed(T.META, json({ name, size, type: mime, lastModified }));
        this.set({ phase: "verify", code: this.code });
        return;
      }
      case T.ACCEPT:
        if (this.state.phase !== "verify") throw new ProtocolError(msg("Unexpected accept."));
        this.started = now();
        this.set({ phase: "sending", code: this.code, progress: { done: 0, total: this.file.meta.size } });
        void this.pump().catch((e) => this.fail(e));
        return;
      case T.REJECT: {
        const m = parseJson(body);
        this.set({ phase: "rejected", message: typeof m.message === "string" && m.message.length < 500 ? m.message : msg("The receiver declined the file.") });
        setTimeout(() => this.wire.close(), 250);
        return;
      }
      case T.ACK: {
        const m = parseJson(body);
        const n = Number(m.bytes);
        if (!Number.isSafeInteger(n) || n < this.acked || n > this.sent) throw new ProtocolError(msg("The receiver reported impossible progress."));
        this.acked = n;
        if (this.state.phase === "sending" || this.state.phase === "finishing") {
          this.set({ ...this.state, progress: { done: n, total: this.file.meta.size } });
        }
        this.ackWaiters.splice(0).forEach((f) => f());
        return;
      }
      case T.RESULT: {
        const m = parseJson(body);
        if (this.state.phase !== "finishing") throw new ProtocolError(msg("Unexpected result."));
        if (m.ok === true) this.set({ phase: "done", code: this.code, sha256: this.sha, ms: now() - this.started });
        else this.set({ phase: "failed", message: typeof m.message === "string" ? `The receiver couldn't save the file: ${m.message}` : msg("The receiver couldn't verify the file.") });
        setTimeout(() => this.wire.close(), 250);
        return;
      }
      default:
        throw new ProtocolError(msg("The other device sent an unexpected message."));
    }
  }

  private async pump() {
    const { size } = this.file.meta;
    const hash = new Sha256();
    for (let offset = 0; offset < size; ) {
      const end = Math.min(size, offset + READ_BLOCK);
      const block = await this.file.read(offset, end);
      if (block.length !== end - offset) throw new ProtocolError(msg("The file changed or couldn't be read while sending."));
      hash.update(block);
      for (let p = 0; p < block.length; p += this.maxPayload) {
        await this.waitForRoom();
        if (this.state.phase !== "sending") return;
        const piece = block.subarray(p, Math.min(block.length, p + this.maxPayload));
        await this.sendSealed(T.CHUNK, piece);
        this.sent += piece.length;
      }
      offset = end;
    }
    if (this.state.phase !== "sending") return;
    this.sha = toHex(hash.digest());
    this.set({ phase: "finishing", code: this.code, progress: this.state.progress });
    await this.sendSealed(T.DONE, json({ bytes: size, sha256: this.sha }));
  }

  private async waitForRoom() {
    for (;;) {
      if (this.state.phase !== "sending") return;
      if (this.sent - this.acked > WINDOW) await new Promise<void>((r) => this.ackWaiters.push(r));
      else if (this.wire.bufferedAmount() > HIGH_WATER) await this.wire.waitForDrain();
      else return;
    }
  }

  protected onLost() {
    this.set({ phase: "failed", message: msg("The connection to the receiver was lost before the transfer finished. Nothing was delivered; try again.") });
  }

  protected async cleanup() {
    this.ackWaiters.splice(0).forEach((f) => f());
  }
}

export type MetaCheck = (meta: FileMeta) => { ok: true; warning: string | null } | { ok: false; message: string };

export class ReceiverSession extends Peer<ReceiverState> {
  private meta: FileMeta | null = null;
  private sink: Sink | null = null;
  private received = 0;
  private lastAck = 0;
  private hash = new Sha256();
  private started = 0;

  constructor(wire: Wire, linkKey: Uint8Array, onState: (s: ReceiverState) => void) {
    super("receiver", wire, linkKey, onState, { phase: "handshake" });
  }

  /** Call once the wire is open: sends the commitment. */
  async start() {
    const eph = await this.eph;
    this.sendPlain(T.COMMIT, await commitment(eph.publicKey));
  }

  private get code() {
    return this.session?.code ?? "";
  }

  /** Accept the offered file; `sink` receives the bytes. */
  async accept(sink: Sink) {
    if (this.state.phase !== "offered" || !this.meta) {
      await sink.abort();
      return;
    }
    this.sink = sink;
    this.started = now();
    this.set({ phase: "receiving", code: this.code, meta: this.meta, progress: { done: 0, total: this.meta.size } });
    await this.sendSealed(T.ACCEPT, json({}));
  }

  /** Decline (too large, wrong code, not wanted). The sender sees `message`. */
  async reject(message: string) {
    if (this.state.phase !== "offered") return;
    this.set({ phase: "rejected", message: msg("You declined the file.") });
    await this.sendSealed(T.REJECT, json({ message })).catch(() => {});
    setTimeout(() => this.wire.close(), 250);
  }

  protected async handle(type: number, body: Uint8Array) {
    switch (type) {
      case T.BUSY:
        throw new ProtocolError(msg("The sender is busy sending this file to another device. Reload this page to try again when it has finished."));
      case T.HELLO: {
        if (this.session || body.length !== PUBLIC_KEY_BYTES) throw new ProtocolError(msg("Unexpected key."));
        const eph = await this.eph;
        this.sendPlain(T.REVEAL, eph.publicKey);
        this.session = await deriveSession(eph, body.slice(), eph.publicKey, this.linkKey);
        return;
      }
      case T.META: {
        if (this.meta) throw new ProtocolError(msg("Unexpected file details."));
        this.meta = parseMeta(parseJson(body));
        this.set({ phase: "offered", code: this.code, meta: this.meta });
        return;
      }
      case T.CHUNK: {
        if (this.wireGone) return;
        if (this.state.phase !== "receiving" || !this.sink || !this.meta) throw new ProtocolError(msg("Data arrived before you accepted."));
        if (this.received + body.length > this.meta.size) throw new ProtocolError(msg("The sender sent more data than announced."));
        this.hash.update(body);
        await this.sink.write(body);
        this.received += body.length;
        if (this.received - this.lastAck >= ACK_EVERY || this.received === this.meta.size) {
          this.lastAck = this.received;
          await this.sendSealed(T.ACK, json({ bytes: this.received }));
        }
        if (this.state.phase === "receiving") this.set({ ...this.state, progress: { done: this.received, total: this.meta.size } });
        return;
      }
      case T.DONE: {
        if (this.state.phase !== "receiving" || !this.sink || !this.meta) throw new ProtocolError(msg("Unexpected end of transfer."));
        const m = parseJson(body);
        const meta = this.meta;
        this.set({ phase: "verifying", code: this.code, meta });
        const sha = toHex(this.hash.digest());
        if (m.bytes !== meta.size || this.received !== meta.size) {
          await this.sendSealed(T.RESULT, json({ ok: false, message: msg("the file arrived incomplete") }));
          throw new ProtocolError(`The file arrived incomplete (${this.received} of ${meta.size} bytes). Nothing was saved; try again.`);
        }
        if (m.sha256 !== sha) {
          await this.sendSealed(T.RESULT, json({ ok: false, message: msg("the SHA-256 checksum didn't match") }));
          throw new ProtocolError(msg("The received file doesn't match the sender's SHA-256 checksum. It was discarded; try again."));
        }
        const file = await this.sink.close();
        this.sink = null;
        await this.sendSealed(T.RESULT, json({ ok: true }));
        this.set({ phase: "done", meta, sha256: sha, file, ms: now() - this.started });
        return;
      }
      default:
        throw new ProtocolError(msg("The other device sent an unexpected message."));
    }
  }

  protected onLost() {
    void this.cleanup();
    this.set({ phase: "failed", message: msg("The connection to the sender was lost before the transfer finished (was the sender's tab closed?). The partial file was discarded.") });
  }

  protected async cleanup() {
    const s = this.sink;
    this.sink = null;
    if (s) await s.abort();
  }
}
