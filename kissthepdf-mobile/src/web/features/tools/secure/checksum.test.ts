// Copied from kissthepdf-web/src/features/tools/secure/checksum.test.ts by scripts/sync-from-web.mjs (source sha256 e218e4c1ac33).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
import { createHash, randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { toHex, utf8 } from "./bytes";
import { checksumFile, createHasher, hashBlob, hashBytes, parseExpected, verify, type Algorithm } from "./checksum";
import { Sha1, Sha256, Sha384, Sha512 } from "./sha";

const M448 = "abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq";
const M896 = "abcdefghbcdefghicdefghijdefghijkefghijklfghijklmghijklmnhijklmnoijklmnopjklmnopqklmnopqrlmnopqrsmnopqrstnopqrstu";

// FIPS 180-4 example values (NIST CSRC "Examples with intermediate values").
const VECTORS: Record<string, Record<string, string>> = {
  sha1: {
    "": "da39a3ee5e6b4b0d3255bfef95601890afd80709",
    abc: "a9993e364706816aba3e25717850c26c9cd0d89d",
    [M448]: "84983e441c3bd26ebaae4aa1f95129e5e54670f1",
  },
  sha256: {
    "": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    abc: "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    [M448]: "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1",
  },
  sha384: {
    abc: "cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7",
    [M896]: "09330c33f71147e83d192fc782cd1b4753111b173b3b05d22fa08086e3b0f712fcc7c71a557e2db966c3e9fa91746039",
  },
  sha512: {
    abc: "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f",
    [M896]: "8e959b75dae313da8cf4f72814fc143f8f7779c6eb9f7fa17299aeadb6889018501d289e4900f7e4331b99dec4b5433ac7d329eeb6dd26545e96e55b874be909",
  },
  md5: {
    "": "d41d8cd98f00b204e9800998ecf8427e",
    abc: "900150983cd24fb0d6963f7d28e17f72",
  },
};

describe("SHA family (FIPS 180-4 vectors)", () => {
  for (const [algo, cases] of Object.entries(VECTORS)) {
    for (const [msg, hex] of Object.entries(cases)) {
      it(`${algo}(${msg.length ? msg.slice(0, 12) + "…" : "empty"})`, () => {
        expect(hashBytes(utf8(msg), [algo as Algorithm])[algo as Algorithm]).toBe(hex);
      });
    }
  }

  it("one million 'a' (fed in uneven pieces)", () => {
    const want: Record<string, string> = {
      sha1: "34aa973cd4c4daa4f61eeb2bdbad27316534016f",
      sha256: "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0",
      sha512: "e718483d0ce769644e2e42c7bc15b4638e1f98b13b2044285632a803afa973ebde0ff244877ea60a4cb0432ce577c31beb009c5c2c49aa2e4eadb217ad8cc09b",
    };
    const a = new Uint8Array(1_000_000).fill(0x61);
    for (const [algo, hex] of Object.entries(want)) {
      const h = createHasher(algo as Algorithm);
      for (let off = 0; off < a.length; ) {
        const n = Math.min(1 + ((off * 7919) % 9973), a.length - off);
        h.update(a.subarray(off, off + n));
        off += n;
      }
      expect(toHex(h.digest())).toBe(hex);
    }
  });

  it("matches Node's crypto on random data at every length around block boundaries", () => {
    const data = randomBytes(300);
    for (let len = 0; len <= 300; len++) {
      const d = data.subarray(0, len);
      const chunked = (H: new () => { update(x: Uint8Array): unknown; digest(): Uint8Array }) => {
        const h = new H();
        h.update(d.subarray(0, len >> 1));
        h.update(d.subarray(len >> 1));
        return toHex(h.digest());
      };
      expect(chunked(Sha1)).toBe(createHash("sha1").update(d).digest("hex"));
      expect(chunked(Sha256)).toBe(createHash("sha256").update(d).digest("hex"));
      expect(chunked(Sha384)).toBe(createHash("sha384").update(d).digest("hex"));
      expect(chunked(Sha512)).toBe(createHash("sha512").update(d).digest("hex"));
    }
  });

  it("refuses updates after digest", () => {
    const h = new Sha256();
    h.digest();
    expect(() => h.update(new Uint8Array(1))).toThrow();
  });
});

describe("hashBlob", () => {
  it("streams in small chunks and reports progress", async () => {
    const data = randomBytes(10_000);
    const seen: number[] = [];
    const r = await hashBlob(new Blob([data]), ["md5", "sha256"], (done) => seen.push(done), undefined, 1000);
    expect(r.sha256).toBe(createHash("sha256").update(data).digest("hex"));
    expect(r.md5).toBe(createHash("md5").update(data).digest("hex"));
    expect(seen.at(-1)).toBe(10_000);
    expect(seen).toHaveLength(10);
  });
  it("can be stopped", async () => {
    await expect(hashBlob(new Blob([new Uint8Array(10)]), ["sha1"], undefined, () => true, 4)).rejects.toThrow("cancelled");
  });
});

describe("parseExpected / verify", () => {
  const sha = VECTORS.sha256.abc;
  it("reads bare hex, GNU, BSD and SRI forms", () => {
    const { entries, errors } = parseExpected(
      [sha.toUpperCase(), `${VECTORS.md5.abc} *abc.txt`, `SHA1 (abc.txt) = ${VECTORS.sha1.abc}`, "sha256-ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0=", "# comment"].join("\n")
    );
    expect(errors).toEqual([]);
    expect(entries.map((e) => [e.algo, e.fileName])).toEqual([
      ["sha256", undefined],
      ["md5", "abc.txt"],
      ["sha1", "abc.txt"],
      ["sha256", undefined],
    ]);
    expect(entries[0].hex).toBe(sha);
    expect(entries[3].hex).toBe(sha);
  });
  it("explains bad lengths", () => {
    expect(parseExpected("abc123").errors[0]).toMatch(/6 hex digits/);
    expect(parseExpected("SHA256 (x) = abcd").errors[0]).toMatch(/64 hex digits/);
  });
  it("matches by file name first, then bare hashes", () => {
    const digests = hashBytes(utf8("abc"), ["md5", "sha1", "sha256"]);
    const { entries } = parseExpected(`${VECTORS.sha256[""]}  other.iso\n${sha}`);
    expect(verify("abc.txt", digests, entries).status).toBe("match");
    expect(verify("other.iso", digests, entries).status).toBe("mismatch");
    expect(verify("x", digests, []).status).toBe("none");
    expect(verify("x", { md5: digests.md5 }, parseExpected(sha).entries).status).toBe("none");
  });
  it("writes GNU and BSD checksum files", () => {
    const d = hashBytes(utf8("abc"), ["md5", "sha256"]);
    expect(checksumFile([{ name: "a.txt", digests: d }], ["sha256"])).toBe(`${sha}  a.txt\n`);
    expect(checksumFile([{ name: "a.txt", digests: d }], ["md5", "sha256"], true)).toBe(`MD5 (a.txt) = ${d.md5.toUpperCase()}\nSHA256 (a.txt) = ${sha.toUpperCase()}\n`);
  });
});
