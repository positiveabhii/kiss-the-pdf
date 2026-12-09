import { describe, expect, it } from "vitest";
import { CodeError, decodeAnswer, decodeOffer, encodeAnswer, encodeOffer, extractCode, offerLink } from "./manual";
import { parseFragment } from "./link";

const SDP = [
  "v=0",
  "o=- 4611731400430051336 2 IN IP4 127.0.0.1",
  "s=-",
  "t=0 0",
  "a=group:BUNDLE 0",
  "a=extmap-allow-mixed",
  "a=msid-semantic: WMS",
  "m=application 9 UDP/DTLS/SCTP webrtc-datachannel",
  "c=IN IP4 0.0.0.0",
  "a=candidate:1467250027 1 udp 2122260223 192.168.1.20 52345 typ host generation 0",
  "a=candidate:842163049 1 udp 1686052607 203.0.113.7 52345 typ srflx raddr 192.168.1.20 rport 52345 generation 0",
  "a=ice-ufrag:Hj2k",
  "a=ice-pwd:asd88fgpdd777uzjYhagZg9Yt0",
  "a=ice-options:trickle",
  "a=fingerprint:sha-256 9F:55:12:7A:0C:44:6E:22:91:3B:AA:10:9C:51:0E:73:2C:5D:7E:41:B0:7A:6C:90:33:21:4B:CE:13:F7:02:66",
  "a=setup:actpass",
  "a=mid:0",
  "a=sctp-port:5000",
  "a=max-message-size:262144",
  "",
].join("\r\n");

describe("no-relay codes", () => {
  const key = new Uint8Array(32).map((_, i) => i);

  it("round-trips an offer (key + SDP) and compresses it", async () => {
    const code = await encodeOffer(key, SDP);
    expect(code).toMatch(/^ktp-[A-Za-z0-9_-]+$/);
    expect(code.length).toBeLessThan(SDP.length);
    const back = await decodeOffer(code);
    expect(back.sdp).toBe(SDP);
    expect([...back.key]).toEqual([...key]);
  });

  it("round-trips an answer", async () => {
    expect(await decodeAnswer(await encodeAnswer(SDP))).toBe(SDP);
  });

  it("accepts the code with whitespace, line breaks or inside a link", async () => {
    const code = await encodeOffer(key, SDP);
    const wrapped = code.replace(/(.{40})/g, "$1\n  ");
    expect((await decodeOffer(wrapped)).sdp).toBe(SDP);
    const link = offerLink("https://www.kissthepdf.space", "/p2p-file-transfer", code);
    expect((await decodeOffer(link)).sdp).toBe(SDP);
    const frag = parseFragment(new URL(link).hash);
    expect(frag).toEqual({ kind: "offer", code });
    expect(extractCode(`Here it is: ${code}`)).toBe(code);
  });

  it("explains a code pasted on the wrong device", async () => {
    const offer = await encodeOffer(key, SDP);
    const answer = await encodeAnswer(SDP);
    await expect(decodeAnswer(offer)).rejects.toThrow(/your own offer code/);
    await expect(decodeOffer(answer)).rejects.toThrow(/answer code/);
  });

  it("rejects damaged or foreign codes with a readable error", async () => {
    const offer = await encodeOffer(key, SDP);
    await expect(decodeOffer(offer.slice(0, 30))).rejects.toBeInstanceOf(CodeError);
    await expect(decodeOffer(offer.slice(0, -20))).rejects.toBeInstanceOf(CodeError);
    await expect(decodeOffer("hello")).rejects.toThrow(/isn't a code from this tool/);
    await expect(decodeAnswer("ktp-!!!")).rejects.toBeInstanceOf(CodeError);
  });
});
