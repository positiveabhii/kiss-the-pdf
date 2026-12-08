// @mobile-adapted from kissthepdf-web/src/features/tools/secure/keypair.test.ts (source sha256 5432e5a07b8a).
// The RFC 8032 / ssh-keygen vectors run unchanged. Generated-key tests cover the phone's algorithms
// (no RSA) and check the PEM output by importing it into Node's OpenSSL instead of Web Crypto.
import { createPrivateKey, createPublicKey, sign as nodeSign, verify as nodeVerify } from "node:crypto";
import { ed25519 } from "@noble/curves/ed25519.js";
import { p256, p384 } from "@noble/curves/nist.js";
import { describe, expect, it } from "vitest";
import { fromBase64, fromHex, toBase64Url, toHex } from "@web/features/tools/secure/bytes";
import {
  generateKeyPair,
  isPhoneAlgorithm,
  parseSshPrivateKey,
  sshFingerprint,
  sshMpint,
  sshPrivateKey,
  sshPublicBlob,
  sshPublicKeyLine,
  SshReader,
  toPem,
  type KeyJwk,
} from "./keypair";

// RFC 8032 §7.1 TEST 1 key pair. Expected outputs were confirmed with
// OpenSSH's own `ssh-keygen -y -f` and `ssh-keygen -lf` on this exact file.
const RFC_JWK: KeyJwk = {
  kty: "OKP",
  crv: "Ed25519",
  x: toBase64Url(fromHex("d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a")),
  d: toBase64Url(fromHex("9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60")),
};
const RFC_PUBLIC = "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAINdamAGCsQq31Uv+08lkBzoO4XLz2qYjJa8CGmj3B1Ea rfc8032";
const RFC_PRIVATE = `-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
QyNTUxOQAAACDXWpgBgrEKt9VL/tPJZAc6DuFy89qmIyWvAhpo9wdRGgAAAJABAgMEAQID
BAAAAAtzc2gtZWQyNTUxOQAAACDXWpgBgrEKt9VL/tPJZAc6DuFy89qmIyWvAhpo9wdRGg
AAAECdYbGd7/1aYLqESvSS7CzEREnFaXsyaRlwO6wDHK5/YNdamAGCsQq31Uv+08lkBzoO
4XLz2qYjJa8CGmj3B1EaAAAAB3JmYzgwMzIBAgMEBQY=
-----END OPENSSH PRIVATE KEY-----
`;

describe("SSH wire encoding", () => {
  it("encodes mpints per RFC 4251 §5 examples", () => {
    expect(toHex(sshMpint(new Uint8Array([])))).toBe("00000000");
    expect(toHex(sshMpint(fromHex("09a378f9b2e332a7")))).toBe("0000000809a378f9b2e332a7");
    expect(toHex(sshMpint(fromHex("80")))).toBe("000000020080");
    expect(toHex(sshMpint(fromHex("0000ff")))).toBe("0000000200ff");
  });
});

describe("OpenSSH Ed25519 (RFC 8032 test key)", () => {
  it("public key line matches ssh-keygen", () => {
    expect(sshPublicKeyLine(RFC_JWK, "rfc8032")).toBe(RFC_PUBLIC);
  });
  it("fingerprint matches ssh-keygen -lf", async () => {
    expect(await sshFingerprint(RFC_JWK)).toBe("SHA256:bbXpuKG6zhzdmnxq256TlqzFBzRl2f6OOg722cYNbU8");
  });
  it("private key file is byte-identical to the verified one", () => {
    expect(sshPrivateKey(RFC_JWK, "rfc8032", 0x01020304)).toBe(RFC_PRIVATE);
  });
  it("refuses to write a private key from a public JWK", () => {
    expect(() => sshPrivateKey({ ...RFC_JWK, d: undefined })).toThrow(/private key is needed/);
  });
});

describe("generated keys round-trip through the OpenSSH container", () => {
  const cases = [
    ["ed25519", "ssh-ed25519"],
    ["p256", "ecdsa-sha2-nistp256"],
    ["p384", "ecdsa-sha2-nistp384"],
  ] as const;
  it.each(cases)("%s", async (alg, type) => {
    const k = await generateKeyPair(alg);
    const file = sshPrivateKey(k.privateJwk, "me@host");
    expect(file.split("\n").every((l) => l.length <= 70)).toBe(true);
    const p = parseSshPrivateKey(file);
    expect([p.cipher, p.kdf, p.kdfOptions.length, p.count, p.type]).toEqual(["none", "none", 0, 1, type]);
    expect(p.check1).toBe(p.check2);
    expect(p.trailing.length).toBe(0);
    expect(toHex(p.publicBlob)).toBe(toHex(sshPublicBlob(k.publicJwk)));
    const r = new SshReader(p.rest);
    const fields: Uint8Array[] = [];
    for (let i = 0; i < (type === "ssh-ed25519" ? 2 : 3); i++) fields.push(r.bytes());
    expect(r.string()).toBe("me@host");
    const pad = r.remaining;
    expect(Array.from(pad)).toEqual(Array.from({ length: pad.length }, (_, i) => i + 1));
    expect(pad.length).toBeLessThan(8);
    // The private fields hold a working key: derive the public key from them and sign/verify.
    const msg = new TextEncoder().encode("kissthepdf");
    if (type === "ssh-ed25519") {
      const [pub, secret] = fields;
      expect(secret.length).toBe(64);
      expect(toHex(secret.slice(32))).toBe(toHex(pub));
      expect(toHex(ed25519.getPublicKey(secret.slice(0, 32)))).toBe(toHex(pub));
      expect(ed25519.verify(ed25519.sign(msg, secret.slice(0, 32)), msg, pub)).toBe(true);
    } else {
      const [curve, q, d] = fields;
      const c = alg === "p256" ? p256 : p384;
      expect(new TextDecoder().decode(curve)).toBe(alg === "p256" ? "nistp256" : "nistp384");
      const secret = d[0] === 0 ? d.slice(1) : d;
      const padded = new Uint8Array(alg === "p256" ? 32 : 48);
      padded.set(secret, padded.length - secret.length);
      expect(toHex(c.getPublicKey(padded, false))).toBe(toHex(q));
      expect(c.verify(c.sign(msg, padded), msg, q)).toBe(true);
    }
    const line = sshPublicKeyLine(k.publicJwk, "me@host").split(" ");
    expect(line[0]).toBe(type);
    expect(toHex(fromBase64(line[1]))).toBe(toHex(p.publicBlob));
  });

  it("explains that RSA is website-only on the phone", async () => {
    expect(isPhoneAlgorithm("rsa2048")).toBe(false);
    expect(isPhoneAlgorithm("ed25519")).toBe(true);
    await expect(generateKeyPair("rsa2048")).rejects.toThrow(/website/);
  });
});

const pemBody = (pem: string) => {
  const lines = pem.trim().split("\n");
  return { lines, der: fromBase64(lines.slice(1, -1).join("")) };
};

describe("PEM (SPKI / PKCS#8) is read by OpenSSL", () => {
  it.each(["ed25519", "p256", "p384"] as const)("%s keys import into node:crypto and sign/verify both ways", async (alg) => {
    const k = await generateKeyPair(alg);
    const pub = toPem(k.spki, "PUBLIC KEY");
    const priv = toPem(k.pkcs8, "PRIVATE KEY");
    for (const [pem, label] of [[pub, "PUBLIC KEY"], [priv, "PRIVATE KEY"]] as const) {
      const { lines } = pemBody(pem);
      expect(lines[0]).toBe(`-----BEGIN ${label}-----`);
      expect(lines.at(-1)).toBe(`-----END ${label}-----`);
      expect(lines.slice(1, -1).every((l) => l.length <= 64)).toBe(true);
    }
    const nodePub = createPublicKey(pub);
    const nodePriv = createPrivateKey(priv);
    // OpenSSL sees the same key in all formats.
    const pubJwk = nodePub.export({ format: "jwk" });
    const privJwk = nodePriv.export({ format: "jwk" });
    expect(pubJwk).toEqual(k.publicJwk);
    expect(privJwk).toEqual(k.privateJwk);
    // OpenSSL re-exports byte-identical DER.
    expect(toHex(new Uint8Array(nodePub.export({ format: "der", type: "spki" })))).toBe(toHex(k.spki));
    const msg = Buffer.from("kissthepdf");
    const hash = alg === "ed25519" ? null : alg === "p256" ? "sha256" : "sha384";
    const opts = alg === "ed25519" ? {} : { dsaEncoding: "ieee-p1363" as const };
    const sig = nodeSign(hash, msg, { key: nodePriv, ...opts });
    const d = fromBase64(k.privateJwk.d!);
    if (alg === "ed25519") {
      expect(ed25519.verify(new Uint8Array(sig), msg, fromBase64(k.publicJwk.x!))).toBe(true);
      expect(nodeVerify(null, msg, nodePub, ed25519.sign(msg, d))).toBe(true);
    } else {
      const c = alg === "p256" ? p256 : p384;
      const point = c.getPublicKey(d, false);
      // OpenSSL doesn't normalise S, so accept high-S signatures (noble rejects them by default).
      expect(c.verify(new Uint8Array(sig), msg, point, { lowS: false })).toBe(true);
      expect(nodeVerify(hash, msg, { key: nodePub, ...opts }, c.sign(msg, d))).toBe(true);
    }
  });

  it("JWK output has only portable fields", async () => {
    const k = await generateKeyPair("ed25519");
    expect(Object.keys(k.privateJwk).sort()).toEqual(["crv", "d", "kty", "x"]);
    expect(k.publicJwk).not.toHaveProperty("d");
  });
});
