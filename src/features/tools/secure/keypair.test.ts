import { describe, expect, it } from "vitest";
import { fromBase64, fromHex, toBase64Url, toHex } from "./bytes";
import {
  generateKeyPair,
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
    ["rsa2048", "ssh-rsa"],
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
    // Padding is 1, 2, 3… and the private section is a multiple of 8.
    const r = new SshReader(p.rest);
    const fields = type === "ssh-ed25519" ? 2 : type === "ssh-rsa" ? 6 : 3;
    for (let i = 0; i < fields; i++) r.bytes();
    expect(r.string()).toBe("me@host");
    const pad = r.remaining;
    expect(Array.from(pad)).toEqual(Array.from({ length: pad.length }, (_, i) => i + 1));
    expect(pad.length).toBeLessThan(8);
    // The public line's blob decodes to the same blob.
    const line = sshPublicKeyLine(k.publicJwk, "me@host").split(" ");
    expect(line[0]).toBe(type);
    expect(toHex(fromBase64(line[1]))).toBe(toHex(p.publicBlob));
  }, 30000);

  it("RSA public blob is type, e, n with e = 65537", async () => {
    const k = await generateKeyPair("rsa2048");
    const r = new SshReader(sshPublicBlob(k.publicJwk));
    expect(r.string()).toBe("ssh-rsa");
    expect(toHex(r.bytes())).toBe("010001");
    const n = r.bytes();
    expect(n.length).toBe(257); // 2048-bit modulus with a 0x00 sign byte
    expect(n[0]).toBe(0);
    expect(r.done).toBe(true);
  }, 30000);
});

describe("PEM", () => {
  it("wraps at 64 characters and re-imports in Web Crypto", async () => {
    const k = await generateKeyPair("p256");
    const pem = toPem(k.spki, "PUBLIC KEY");
    const lines = pem.trim().split("\n");
    expect(lines[0]).toBe("-----BEGIN PUBLIC KEY-----");
    expect(lines.at(-1)).toBe("-----END PUBLIC KEY-----");
    expect(lines.slice(1, -1).every((l) => l.length <= 64)).toBe(true);
    const der = fromBase64(lines.slice(1, -1).join(""));
    await expect(crypto.subtle.importKey("spki", der as BufferSource, { name: "ECDSA", namedCurve: "P-256" }, true, ["verify"])).resolves.toBeTruthy();
  });
  it("JWK output has no browser-only fields", async () => {
    const k = await generateKeyPair("ed25519");
    expect(k.privateJwk).not.toHaveProperty("ext");
    expect(k.privateJwk).not.toHaveProperty("key_ops");
    expect(k.publicJwk).not.toHaveProperty("d");
  });
});
