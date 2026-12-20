import { describe, expect, it } from "vitest";
import { crc32 } from "./bits";
import { createOggOpusMuxer, oggPage, opusPacketSamples } from "./ogg";

interface Page {
  flags: number;
  granule: number;
  serial: number;
  seq: number;
  segments: number[];
  packets: Uint8Array[];
  /** True when the page's last packet continues on the next page. */
  open: boolean;
}

/** Strict page parser: checks capture pattern, version and CRC. */
function parsePages(file: Uint8Array): Page[] {
  const pages: Page[] = [];
  let o = 0;
  while (o < file.length) {
    expect(String.fromCharCode(...file.subarray(o, o + 4))).toBe("OggS");
    expect(file[o + 4]).toBe(0);
    const v = new DataView(file.buffer, file.byteOffset + o);
    const nseg = file[o + 26];
    const segments = Array.from(file.subarray(o + 27, o + 27 + nseg));
    const bodyLen = segments.reduce((s, x) => s + x, 0);
    const len = 27 + nseg + bodyLen;
    const copy = file.slice(o, o + len);
    const stored = new DataView(copy.buffer).getUint32(22, true);
    copy.fill(0, 22, 26);
    expect(crc32(copy)).toBe(stored);
    const packets: Uint8Array[] = [];
    let p = o + 27 + nseg;
    let start = p;
    for (const s of segments) {
      p += s;
      if (s < 255) {
        packets.push(file.slice(start, p));
        start = p;
      }
    }
    pages.push({
      flags: file[o + 5],
      granule: v.getUint32(6, true) + v.getUint32(10, true) * 2 ** 32,
      serial: v.getUint32(14, true),
      seq: v.getUint32(18, true),
      segments,
      packets,
      open: segments.length > 0 && segments[segments.length - 1] === 255,
    });
    o += len;
  }
  return pages;
}

const join = (parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
};

/** A fake Opus packet: TOC for CELT 20 ms (config 31), code 0, then `len - 1` payload bytes. */
const packet = (len: number, fill: number) => {
  const p = new Uint8Array(len).fill(fill);
  p[0] = (31 << 3) | 0;
  return p;
};

describe("Ogg CRC", () => {
  it("matches the Ogg reference value", () => {
    // Ogg CRC = CRC-32/POSIX without the final inversion (POSIX check value 0x765e7680).
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0x89a1897f);
  });
});

describe("Ogg Opus muxer", () => {
  it("writes OpusHead/OpusTags pages and monotonic audio pages", () => {
    const mux = createOggOpusMuxer({ channelCount: 2, preSkip: 312, inputSampleRate: 44100, serial: 0x1234 });
    const n = 250; // 5 s of 20 ms packets
    const sizes: number[] = [];
    for (let i = 0; i < n; i++) {
      const len = 1 + ((i * 37) % 600);
      sizes.push(len);
      mux.addPacket(packet(len, i & 0xff), 960);
    }
    const file = join(mux.finish(n * 960 - 500));
    const pages = parsePages(file);
    expect(pages[0].flags).toBe(2);
    expect(pages[0].packets).toHaveLength(1);
    const head = pages[0].packets[0];
    expect(String.fromCharCode(...head.subarray(0, 8))).toBe("OpusHead");
    expect(head[8]).toBe(1);
    expect(head[9]).toBe(2);
    expect(new DataView(head.buffer).getUint16(10, true)).toBe(312);
    expect(new DataView(head.buffer).getUint32(12, true)).toBe(44100);
    expect(String.fromCharCode(...pages[1].packets[0].subarray(0, 8))).toBe("OpusTags");
    expect(pages[1].granule).toBe(0);
    pages.forEach((p, i) => {
      expect(p.seq).toBe(i);
      expect(p.serial).toBe(0x1234);
      expect(p.segments.length).toBeLessThanOrEqual(255);
      expect(p.open).toBe(false);
    });
    const audio = pages.slice(2);
    expect(audio.length).toBeGreaterThanOrEqual(5);
    let prev = 0;
    let count = 0;
    for (const [i, p] of audio.entries()) {
      count += p.packets.length;
      expect(p.granule).toBeGreaterThanOrEqual(prev);
      if (i < audio.length - 1) {
        expect(p.granule).toBe(count * 960);
        expect(p.flags).toBe(0);
        expect(p.granule - prev).toBeLessThanOrEqual(48000 + 960);
      }
      prev = p.granule;
    }
    expect(count).toBe(n);
    const last = audio[audio.length - 1];
    expect(last.flags).toBe(4);
    expect(last.granule).toBe(312 + n * 960 - 500);
    // Payload round-trips in order.
    const got = audio.flatMap((p) => p.packets);
    got.forEach((p, i) => {
      expect(p.length).toBe(sizes[i]);
      expect(p[1] ?? i & 0xff).toBe(i & 0xff);
    });
  });

  it("laces 255-byte multiples with a terminating zero segment and splits pages at 255 segments", () => {
    const mux = createOggOpusMuxer({ channelCount: 1, preSkip: 0, inputSampleRate: 48000, serial: 1, pageSamples: 1e9 });
    for (let i = 0; i < 100; i++) mux.addPacket(packet(510, 1), 960); // 3 segments each (255, 255, 0)
    const pages = parsePages(join(mux.finish()));
    const audio = pages.slice(2);
    expect(audio[0].segments.slice(0, 3)).toEqual([255, 255, 0]);
    expect(audio[0].segments.length).toBe(255);
    expect(audio.flatMap((p) => p.packets).every((p) => p.length === 510)).toBe(true);
    expect(audio[audio.length - 1].granule).toBe(100 * 960);
  });

  it("keeps an encoder OpusHead (with our pre-skip) and handles an empty stream", () => {
    const given = new Uint8Array(19);
    given.set(new TextEncoder().encode("OpusHead"));
    given[8] = 1;
    given[9] = 2;
    const mux = createOggOpusMuxer({ channelCount: 2, preSkip: 120, inputSampleRate: 48000, opusHead: given });
    const pages = parsePages(join(mux.finish(0)));
    expect(new DataView(pages[0].packets[0].buffer).getUint16(10, true)).toBe(120);
    expect(pages).toHaveLength(3);
    expect(pages[2].flags).toBe(4);
    expect(pages[2].granule).toBe(0);
  });

  it("drain() hands out finished pages once", () => {
    const mux = createOggOpusMuxer({ channelCount: 1, preSkip: 312, inputSampleRate: 48000, serial: 9 });
    const first = mux.drain();
    expect(first).toHaveLength(2);
    for (let i = 0; i < 120; i++) mux.addPacket(packet(100, 2), 960);
    const mid = mux.drain();
    const rest = mux.finish();
    const pages = parsePages(join([...first, ...mid, ...rest]));
    expect(pages.map((p) => p.seq)).toEqual(pages.map((_, i) => i));
  });

  it("reads packet durations from the TOC", () => {
    expect(opusPacketSamples(Uint8Array.of((31 << 3) | 0))).toBe(960); // CELT 20 ms
    expect(opusPacketSamples(Uint8Array.of((28 << 3) | 1))).toBe(240); // CELT 5 ms ×2
    expect(opusPacketSamples(Uint8Array.of((3 << 3) | 3, 3))).toBe(8640); // SILK 60 ms ×3
    expect(opusPacketSamples(Uint8Array.of((13 << 3) | 2))).toBe(1920); // Hybrid 20 ms ×2
    expect(opusPacketSamples(new Uint8Array(0))).toBe(0);
  });

  it("oggPage refuses more than 255 segments", () => {
    expect(() => oggPage([new Uint8Array(255 * 255)], 0, 0, 1, 0)).toThrow();
  });
});
