import { createHash, randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { T, ACK_EVERY, WINDOW, ReceiverSession, SenderSession, parseMeta, sanitizeFileName, sendBusy, type FileSource, type ReceiverState, type SenderState, type Sink, type Wire } from "./session";

type Tap = (frame: Uint8Array, from: "sender" | "receiver") => Uint8Array | null;

/** Two in-memory ends of an ordered, reliable channel with a send buffer, like an RTCDataChannel. */
function channel(tap?: Tap) {
  const ends = {
    sender: { recv: (f: Uint8Array) => void f, closed: () => {}, buffered: 0, open: true, drains: [] as (() => void)[] },
    receiver: { recv: (f: Uint8Array) => void f, closed: () => {}, buffered: 0, open: true, drains: [] as (() => void)[] },
  };
  const make = (me: "sender" | "receiver"): Wire => {
    const other = me === "sender" ? "receiver" : "sender";
    return {
      send(frame) {
        if (!ends[me].open) return; // like the browser adapter: sends after close are dropped
        const out = tap ? tap(frame.slice(), me) : frame.slice();
        ends[me].buffered += frame.length;
        setTimeout(() => {
          ends[me].buffered -= frame.length;
          if (ends[me].buffered <= 64 * 1024) ends[me].drains.splice(0).forEach((f) => f());
          if (out && ends[other].open) ends[other].recv(out);
        }, 0);
      },
      bufferedAmount: () => ends[me].buffered,
      waitForDrain: () => new Promise<void>((r) => (ends[me].open ? ends[me].drains.push(r) : r())),
      close() {
        if (!ends.sender.open && !ends.receiver.open) return;
        ends.sender.open = ends.receiver.open = false;
        setTimeout(() => {
          ends.sender.closed();
          ends.receiver.closed();
          ends.sender.drains.splice(0).forEach((f) => f());
          ends.receiver.drains.splice(0).forEach((f) => f());
        }, 0);
      },
    };
  };
  return { ends, sender: make("sender"), receiver: make("receiver") };
}

function source(data: Uint8Array, name = "report.pdf", type = "application/pdf"): FileSource {
  return { meta: { name, size: data.length, type, lastModified: 1_700_000_000_000 }, read: async (s, e) => data.slice(s, e) };
}

function memorySink(delayMs = 0) {
  const parts: Uint8Array[] = [];
  const stats = { aborted: false, closed: false, writes: 0 };
  const sink: Sink = {
    async write(c) {
      if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
      parts.push(c.slice());
      stats.writes++;
    },
    async close() {
      stats.closed = true;
      return null;
    },
    async abort() {
      stats.aborted = true;
    },
  };
  const bytes = () => {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let o = 0;
    for (const p of parts) {
      out.set(p, o);
      o += p.length;
    }
    return out;
  };
  return { sink, stats, bytes };
}

function until<S extends { phase: string }>(get: () => S, phases: string[], ms = 10_000): Promise<S> {
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const tick = () => {
      const s = get();
      if (phases.includes(s.phase)) return resolve(s);
      if (Date.now() - t0 > ms) return reject(new Error(`stuck in ${s.phase}`));
      setTimeout(tick, 2);
    };
    tick();
  });
}

function setup(data: Uint8Array, opts: { tap?: Tap; senderKey?: Uint8Array; receiverKey?: Uint8Array; maxFrame?: number } = {}) {
  const key = new Uint8Array(32).fill(42);
  const ch = channel(opts.tap);
  let s: SenderState = { phase: "handshake" };
  let r: ReceiverState = { phase: "handshake" };
  const sender = new SenderSession(ch.sender, opts.senderKey ?? key, source(data), (x) => (s = x), { maxFrame: opts.maxFrame ?? 16 * 1024 });
  const receiver = new ReceiverSession(ch.receiver, opts.receiverKey ?? key, (x) => (r = x));
  ch.ends.sender.recv = (f) => sender.receive(f);
  ch.ends.receiver.recv = (f) => receiver.receive(f);
  ch.ends.sender.closed = () => sender.wireClosed();
  ch.ends.receiver.closed = () => receiver.wireClosed();
  void receiver.start();
  return { sender, receiver, ch, s: () => s, r: () => r };
}

describe("p2p transfer session", () => {
  it("transfers a file end to end with matching codes and SHA-256", async () => {
    const data = new Uint8Array(randomBytes(3 * 1024 * 1024 + 12345));
    const t = setup(data);
    const offered = await until(t.r, ["offered"]);
    const verify = await until(t.s, ["verify"]);
    if (offered.phase !== "offered" || verify.phase !== "verify") throw new Error();
    expect(offered.code).toMatch(/^\d{6}$/);
    expect(offered.code).toBe(verify.code);
    expect(offered.meta).toEqual({ name: "report.pdf", size: data.length, type: "application/pdf", lastModified: 1_700_000_000_000 });

    const mem = memorySink();
    await t.receiver.accept(mem.sink);
    const rDone = await until(t.r, ["done", "failed"]);
    const sDone = await until(t.s, ["done", "failed"]);
    expect(rDone.phase).toBe("done");
    expect(sDone.phase).toBe("done");
    const expected = createHash("sha256").update(data).digest("hex");
    if (rDone.phase === "done") expect(rDone.sha256).toBe(expected);
    if (sDone.phase === "done") expect(sDone.sha256).toBe(expected);
    expect(mem.stats.closed).toBe(true);
    expect(Buffer.from(mem.bytes()).equals(Buffer.from(data))).toBe(true);
  });

  it("transfers an empty file", async () => {
    const t = setup(new Uint8Array(0));
    await until(t.r, ["offered"]);
    const mem = memorySink();
    await t.receiver.accept(mem.sink);
    expect((await until(t.r, ["done", "failed"])).phase).toBe("done");
    expect((await until(t.s, ["done", "failed"])).phase).toBe("done");
    expect(mem.bytes().length).toBe(0);
  });

  it("never lets more than the window run ahead of a slow receiver", async () => {
    const data = new Uint8Array(randomBytes(WINDOW * 2 + 5000));
    let chunksIn = 0;
    let maxAhead = 0;
    const mem = memorySink(1);
    const t = setup(data, {
      maxFrame: 64 * 1024,
      tap: (f, from) => {
        if (from === "sender" && f[0] === T.CHUNK) chunksIn++;
        return f;
      },
    });
    await until(t.r, ["offered"]);
    await t.receiver.accept(mem.sink);
    const timer = setInterval(() => (maxAhead = Math.max(maxAhead, chunksIn - mem.stats.writes)), 1);
    await until(t.r, ["done", "failed"], 30_000);
    clearInterval(timer);
    expect(t.r().phase).toBe("done");
    // Window plus the unacknowledged tail since the last ACK, in 64 KB frames.
    expect(maxAhead).toBeLessThanOrEqual((WINDOW + ACK_EVERY) / (64 * 1024 - 17) + 2);
  }, 30_000);

  it("tells the sender when the receiver declines", async () => {
    const t = setup(new Uint8Array(1000));
    await until(t.r, ["offered"]);
    await t.receiver.reject("This file is 4 GB. This browser can save up to 2 GB here.");
    const s = await until(t.s, ["rejected"]);
    expect(s).toEqual({ phase: "rejected", message: "This file is 4 GB. This browser can save up to 2 GB here." });
  });

  it("stops both sides when the receiver cancels mid-transfer, and discards the partial file", async () => {
    const data = new Uint8Array(randomBytes(8 * 1024 * 1024));
    const mem = memorySink(1);
    const t = setup(data);
    await until(t.r, ["offered"]);
    await t.receiver.accept(mem.sink);
    await new Promise((r) => setTimeout(r, 30));
    await t.receiver.cancel();
    expect(t.r()).toMatchObject({ phase: "cancelled", byPeer: false });
    expect(await until(t.s, ["cancelled", "failed"])).toMatchObject({ phase: "cancelled", byPeer: true });
    expect(mem.stats.aborted).toBe(true);
  });

  it("stops both sides when the sender cancels", async () => {
    const t = setup(new Uint8Array(randomBytes(8 * 1024 * 1024)));
    await until(t.r, ["offered"]);
    const mem = memorySink(1);
    await t.receiver.accept(mem.sink);
    await new Promise((r) => setTimeout(r, 30));
    await t.sender.cancel();
    expect(await until(t.r, ["cancelled", "failed"])).toMatchObject({ phase: "cancelled", byPeer: true });
    expect(mem.stats.aborted).toBe(true);
  });

  it("fails loudly if a chunk is tampered with", async () => {
    let n = 0;
    const t = setup(new Uint8Array(randomBytes(500_000)), {
      tap: (f, from) => {
        if (from === "sender" && f[0] === T.CHUNK && ++n === 5) f[100] ^= 0xff;
        return f;
      },
    });
    await until(t.r, ["offered"]);
    const mem = memorySink();
    await t.receiver.accept(mem.sink);
    const r = await until(t.r, ["done", "failed"]);
    expect(r.phase).toBe("failed");
    if (r.phase === "failed") expect(r.message).toMatch(/integrity check/);
    expect(mem.stats.aborted).toBe(true);
    expect(mem.stats.closed).toBe(false);
    expect((await until(t.s, ["done", "failed", "cancelled"])).phase).toBe("failed");
  });

  it("fails loudly if a chunk goes missing", async () => {
    let n = 0;
    const t = setup(new Uint8Array(randomBytes(500_000)), { tap: (f, from) => (from === "sender" && f[0] === T.CHUNK && ++n === 3 ? null : f) });
    await until(t.r, ["offered"]);
    await t.receiver.accept(memorySink().sink);
    const r = await until(t.r, ["done", "failed"]);
    expect(r.phase).toBe("failed");
  });

  it("can't get past the handshake without the right link key", async () => {
    const t = setup(new Uint8Array(100), { receiverKey: new Uint8Array(32).fill(1) });
    const r = await until(t.r, ["failed"]);
    if (r.phase === "failed") expect(r.message).toMatch(/integrity check/);
  });

  it("refuses a receiver whose key doesn't match its commitment", async () => {
    let swapped = false;
    const t = setup(new Uint8Array(100), {
      tap: (f, from) => {
        if (from === "receiver" && f[0] === T.REVEAL && !swapped) {
          swapped = true;
          const g = f.slice();
          g[10] ^= 1;
          return g;
        }
        return f;
      },
    });
    const s = await until(t.s, ["failed"]);
    if (s.phase === "failed") expect(s.message).toMatch(/commitment/);
  });

  it("shows different codes on the two screens when a relay sits in the middle", async () => {
    const key = new Uint8Array(32).fill(42);
    // Real sender <-> MITM receiver, and MITM sender <-> real receiver.
    const a = channel();
    const b = channel();
    let s: SenderState = { phase: "handshake" };
    let r: ReceiverState = { phase: "handshake" };
    const sender = new SenderSession(a.sender, key, source(new Uint8Array(10)), (x) => (s = x));
    const mitmIn = new ReceiverSession(a.receiver, key, () => {});
    const mitmOut = new SenderSession(b.sender, key, source(new Uint8Array(10)), () => {});
    const receiver = new ReceiverSession(b.receiver, key, (x) => (r = x));
    a.ends.sender.recv = (f) => sender.receive(f);
    a.ends.receiver.recv = (f) => mitmIn.receive(f);
    b.ends.sender.recv = (f) => mitmOut.receive(f);
    b.ends.receiver.recv = (f) => receiver.receive(f);
    void mitmIn.start();
    void receiver.start();
    const sv = await until(() => s, ["verify"]);
    const ro = await until(() => r, ["offered"]);
    if (sv.phase !== "verify" || ro.phase !== "offered") throw new Error();
    expect(sv.code).not.toBe(ro.code);
  });

  it("tells a second receiver that the sender is busy", async () => {
    const ch = channel();
    let r: ReceiverState = { phase: "handshake" };
    const receiver = new ReceiverSession(ch.receiver, new Uint8Array(32), (x) => (r = x));
    ch.ends.receiver.recv = (f) => receiver.receive(f);
    ch.ends.receiver.closed = () => receiver.wireClosed();
    void receiver.start();
    sendBusy(ch.sender);
    const s = await until(() => r, ["failed"]);
    if (s.phase === "failed") expect(s.message).toMatch(/busy sending this file to another device/);
  });

  it("reports a lost connection on both sides", async () => {
    const t = setup(new Uint8Array(randomBytes(4 * 1024 * 1024)));
    await until(t.r, ["offered"]);
    const mem = memorySink(1);
    await t.receiver.accept(mem.sink);
    await new Promise((r) => setTimeout(r, 20));
    t.ch.sender.close();
    expect((await until(t.r, ["failed"])).phase).toBe("failed");
    expect((await until(t.s, ["failed"])).phase).toBe("failed");
    expect(mem.stats.aborted).toBe(true);
  });
});

describe("file details", () => {
  it("sanitises names from the other device", () => {
    expect(sanitizeFileName("../../etc/passwd")).toBe("_.._etc_passwd");
    expect(sanitizeFileName("a<b>c:d.txt")).toBe("a_b_c_d.txt");
    expect(sanitizeFileName("  .hidden. ")).toBe("hidden");
    expect(sanitizeFileName("")).toBe("received-file");
    expect(sanitizeFileName(42)).toBe("received-file");
    const long = sanitizeFileName(`${"x".repeat(300)}.pdf`);
    expect(long.length).toBe(200);
    expect(long.endsWith(".pdf")).toBe(true);
    expect(sanitizeFileName("Résumé 2026 – final 📄.pdf")).toBe("Résumé 2026 – final 📄.pdf");
  });

  it("validates the announced size and type", () => {
    expect(parseMeta({ name: "a.txt", size: 5, type: "text/plain", lastModified: 1 })).toEqual({ name: "a.txt", size: 5, type: "text/plain", lastModified: 1 });
    expect(parseMeta({ name: "a", size: 5, type: "<script>" }).type).toBe("");
    expect(() => parseMeta({ name: "a", size: -1 })).toThrow();
    expect(() => parseMeta({ name: "a", size: 2 ** 60 })).toThrow();
    expect(() => parseMeta(null)).toThrow();
  });
});
