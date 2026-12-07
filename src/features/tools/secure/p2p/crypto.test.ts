import { describe, expect, it } from "vitest";
import { checkCommitment, codeFromBytes, commitment, deriveSession, formatCode, frameIv, newEphemeral, open, seal, signalingPassword } from "./crypto";

const key32 = (fill: number) => new Uint8Array(32).fill(fill);

describe("p2p crypto", () => {
  it("gives both sides the same code and a working shared key", async () => {
    const s = await newEphemeral();
    const r = await newEphemeral();
    expect(s.publicKey.length).toBe(65);
    const a = await deriveSession(s, s.publicKey, r.publicKey, key32(7));
    const b = await deriveSession(r, s.publicKey, r.publicKey, key32(7));
    expect(a.code).toMatch(/^\d{6}$/);
    expect(a.code).toBe(b.code);
    const sealed = await seal(a.key, 1, 0, 0x20, new Uint8Array([1, 2, 3]));
    expect([...(await open(b.key, 1, 0, 0x20, sealed))]).toEqual([1, 2, 3]);
  });

  it("gives different codes when someone sits in the middle", async () => {
    const s = await newEphemeral();
    const r = await newEphemeral();
    const m1 = await newEphemeral();
    const m2 = await newEphemeral();
    const link = key32(9);
    const senderSide = await deriveSession(s, s.publicKey, m1.publicKey, link);
    const receiverSide = await deriveSession(r, m2.publicKey, r.publicKey, link);
    // A collision is possible with probability 1e-6; these fixed-size random keys make it vanishingly unlikely to flake.
    expect(senderSide.code).not.toBe(receiverSide.code);
  });

  it("gives a different code and key without the right link key", async () => {
    const s = await newEphemeral();
    const r = await newEphemeral();
    const a = await deriveSession(s, s.publicKey, r.publicKey, key32(1));
    const b = await deriveSession(r, s.publicKey, r.publicKey, key32(2));
    expect(a.code).not.toBe(b.code);
    const sealed = await seal(a.key, 1, 0, 0x20, new Uint8Array([1]));
    await expect(open(b.key, 1, 0, 0x20, sealed)).rejects.toThrow();
  });

  it("authenticates the counter, direction and frame type", async () => {
    const s = await newEphemeral();
    const r = await newEphemeral();
    const { key } = await deriveSession(s, s.publicKey, r.publicKey, key32(3));
    const sealed = await seal(key, 1, 5, 0x20, new Uint8Array(100));
    await expect(open(key, 1, 6, 0x20, sealed)).rejects.toThrow(); // reordered / replayed
    await expect(open(key, 2, 5, 0x20, sealed)).rejects.toThrow(); // reflected
    await expect(open(key, 1, 5, 0x22, sealed)).rejects.toThrow(); // type changed
    const flipped = sealed.slice();
    flipped[10] ^= 1;
    await expect(open(key, 1, 5, 0x20, flipped)).rejects.toThrow(); // tampered
    expect((await open(key, 1, 5, 0x20, sealed)).length).toBe(100);
  });

  it("builds unique 96-bit IVs from direction and a 64-bit counter", () => {
    expect([...frameIv(1, 0)]).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect([...frameIv(2, 258)]).toEqual([2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2]);
    expect([...frameIv(1, 2 ** 32 + 1)]).toEqual([1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1]);
    expect(() => frameIv(1, -1)).toThrow();
  });

  it("checks the commitment", async () => {
    const r = await newEphemeral();
    const other = await newEphemeral();
    const c = await commitment(r.publicKey);
    expect(await checkCommitment(r.publicKey, c)).toBe(true);
    expect(await checkCommitment(other.publicKey, c)).toBe(false);
  });

  it("turns bytes into six digits", () => {
    expect(codeFromBytes(new Uint8Array(8))).toBe("000000");
    expect(codeFromBytes(Uint8Array.of(0, 0, 0, 0, 0, 0x0f, 0x42, 0x3f))).toBe("999999");
    expect(codeFromBytes(Uint8Array.of(0, 0, 0, 0, 0, 0x0f, 0x42, 0x40))).toBe("000000");
    expect(formatCode("482913")).toBe("482 913");
  });

  it("derives a signaling password that is not the link key", async () => {
    const p = await signalingPassword(key32(4));
    expect(p).toMatch(/^[0-9a-f]{64}$/);
    expect(p).not.toBe(await signalingPassword(key32(5)));
  });
});
