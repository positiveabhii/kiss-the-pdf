import { describe, expect, it } from "vitest";
import { aacAudioSpecificConfig, createM4aMuxer, extractAudioSpecificConfig } from "./mp4";

interface Box {
  type: string;
  start: number;
  size: number;
  body: Uint8Array;
  children: Box[];
}

const CONTAINERS = new Set(["moov", "trak", "edts", "mdia", "minf", "dinf", "stbl"]);

function parseBoxes(b: Uint8Array, start = 0, end = b.length, base = 0): Box[] {
  const out: Box[] = [];
  let o = start;
  while (o < end) {
    const v = new DataView(b.buffer, b.byteOffset + o);
    let size = v.getUint32(0);
    const type = String.fromCharCode(...b.subarray(o + 4, o + 8));
    let header = 8;
    if (size === 1) {
      size = v.getUint32(8) * 2 ** 32 + v.getUint32(12);
      header = 16;
    }
    expect(size).toBeGreaterThanOrEqual(header);
    expect(o + size).toBeLessThanOrEqual(end);
    const body = b.subarray(o + header, o + size);
    const box: Box = { type, start: base + o, size, body, children: [] };
    if (CONTAINERS.has(type)) box.children = parseBoxes(b, o + header, o + size, base);
    else if (type === "stsd") box.children = parseBoxes(b, o + header + 8, o + size, base);
    else if (type === "dref") box.children = parseBoxes(b, o + header + 8, o + size, base);
    out.push(box);
    o += size;
  }
  return out;
}

function find(boxes: Box[], path: string): Box {
  const [head, ...rest] = path.split("/");
  const b = boxes.find((x) => x.type === head);
  if (!b) throw new Error(`missing ${head}`);
  return rest.length ? find(b.children, rest.join("/")) : b;
}

const dv = (b: Uint8Array) => new DataView(b.buffer, b.byteOffset, b.byteLength);
const join = (parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
};

describe("AudioSpecificConfig", () => {
  it("encodes AAC-LC with frequency index and channel config", () => {
    expect(Array.from(aacAudioSpecificConfig(44100, 2))).toEqual([0x12, 0x10]);
    expect(Array.from(aacAudioSpecificConfig(48000, 1))).toEqual([0x11, 0x88]);
    // Explicit frequency escape (index 15 + 24 bits).
    const odd = aacAudioSpecificConfig(37800, 2);
    expect(odd.length).toBe(5);
    expect(odd[0] >> 3).toBe(2);
    expect(((odd[0] & 7) << 1) | (odd[1] >> 7)).toBe(15);
    expect(() => aacAudioSpecificConfig(44100, 7)).toThrow();
  });
});

describe("extractAudioSpecificConfig", () => {
  it("accepts a bare ASC, a WebKit-style ES_Descriptor and an esds payload", () => {
    expect(Array.from(extractAudioSpecificConfig(Uint8Array.of(0x11, 0x88)) ?? [])).toEqual([0x11, 0x88]);
    // Captured from Safari 26 (WebKit) AudioEncoder decoderConfig.description, 48 kHz mono.
    const es = Uint8Array.of(
      0x03, 0x80, 0x80, 0x80, 0x22, 0x00, 0x00, 0x00, 0x04, 0x80, 0x80, 0x80, 0x14, 0x40, 0x14, 0x00, 0x18, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x05, 0x80, 0x80, 0x80, 0x02, 0x11, 0x88, 0x06, 0x80, 0x80, 0x80, 0x01, 0x02,
    );
    expect(Array.from(extractAudioSpecificConfig(es) ?? [])).toEqual([0x11, 0x88]);
    expect(Array.from(extractAudioSpecificConfig(Uint8Array.of(0, 0, 0, 0, ...es)) ?? [])).toEqual([0x11, 0x88]);
    expect(extractAudioSpecificConfig(new Uint8Array(0))).toBeNull();
  });
});

describe("M4A muxer", () => {
  function build(frames: number, delay?: number, input?: number) {
    const mux = createM4aMuxer({ sampleRate: 44100, channelCount: 2, encoderDelay: delay });
    const sizes: number[] = [];
    for (let i = 0; i < frames; i++) {
      const len = 200 + ((i * 53) % 300);
      sizes.push(len);
      mux.addSample(new Uint8Array(len).fill(i & 0xff), 1024);
    }
    const file = join(mux.finish(input));
    return { file, sizes, boxes: parseBoxes(file) };
  }

  it("writes ftyp, moov before mdat, and a consistent sample table", () => {
    const frames = 500;
    const { file, sizes, boxes } = build(frames, 2112, frames * 1024 - 2112 - 700);
    expect(boxes.map((b) => b.type)).toEqual(["ftyp", "moov", "mdat"]);
    expect(String.fromCharCode(...boxes[0].body.subarray(0, 4))).toBe("M4A ");
    const mvhd = dv(find(boxes, "moov/mvhd").body);
    expect(mvhd.getUint32(12)).toBe(44100);
    const playable = frames * 1024 - 2112 - 700;
    expect(mvhd.getUint32(16)).toBe(playable);
    expect(dv(find(boxes, "moov/trak/tkhd").body).getUint32(20)).toBe(playable);
    const elst = dv(find(boxes, "moov/trak/edts/elst").body);
    expect(elst.getUint32(4)).toBe(1);
    expect(elst.getUint32(8)).toBe(playable);
    expect(elst.getUint32(12)).toBe(2112);
    const mdhd = dv(find(boxes, "moov/trak/mdia/mdhd").body);
    expect(mdhd.getUint32(12)).toBe(44100);
    expect(mdhd.getUint32(16)).toBe(frames * 1024);
    expect(String.fromCharCode(...find(boxes, "moov/trak/mdia/hdlr").body.subarray(8, 12))).toBe("soun");
    find(boxes, "moov/trak/mdia/minf/smhd");
    find(boxes, "moov/trak/mdia/minf/dinf/dref/url ");
    const mp4a = find(boxes, "moov/trak/mdia/minf/stbl/stsd/mp4a");
    expect(dv(mp4a.body).getUint16(16)).toBe(2);
    expect(dv(mp4a.body).getUint32(24)).toBe(44100 * 65536);
    const esds = mp4a.body.subarray(28);
    expect(String.fromCharCode(...esds.subarray(4, 8))).toBe("esds");
    // DecoderSpecificInfo carries the ASC.
    const asc = Array.from(aacAudioSpecificConfig(44100, 2));
    const hay = Array.from(esds);
    const at = hay.findIndex((x, i) => x === 0x05 && hay[i + 1] === 2 && hay[i + 2] === asc[0] && hay[i + 3] === asc[1]);
    expect(at).toBeGreaterThan(0);

    const stts = dv(find(boxes, "moov/trak/mdia/minf/stbl/stts").body);
    expect(stts.getUint32(4)).toBe(1);
    expect(stts.getUint32(8)).toBe(frames);
    expect(stts.getUint32(12)).toBe(1024);
    const stsz = dv(find(boxes, "moov/trak/mdia/minf/stbl/stsz").body);
    expect(stsz.getUint32(8)).toBe(frames);
    for (let i = 0; i < frames; i++) expect(stsz.getUint32(12 + 4 * i)).toBe(sizes[i]);
    const stsc = dv(find(boxes, "moov/trak/mdia/minf/stbl/stsc").body);
    const perChunk = stsc.getUint32(12);
    const stco = dv(find(boxes, "moov/trak/mdia/minf/stbl/stco").body);
    const chunks = stco.getUint32(4);
    expect(chunks).toBe(Math.ceil(frames / perChunk));
    // Every chunk offset points at the right sample bytes inside mdat.
    const mdat = boxes[2];
    for (let c = 0; c < chunks; c++) {
      const off = stco.getUint32(8 + 4 * c);
      const first = c * perChunk;
      expect(off).toBeGreaterThanOrEqual(mdat.start + 8);
      expect(file[off]).toBe(first & 0xff);
      expect(file[off + sizes[first] - 1]).toBe(first & 0xff);
    }
    expect(mdat.size).toBe(8 + sizes.reduce((s, x) => s + x, 0));
  });

  it("omits the edit list without delay and uses the provided ASC", () => {
    const mux = createM4aMuxer({ sampleRate: 48000, channelCount: 1, audioSpecificConfig: Uint8Array.of(0x11, 0x88, 0x56, 0xe5, 0x00) });
    mux.addSample(new Uint8Array(10), 1024);
    const boxes = parseBoxes(join(mux.finish()));
    expect(() => find(boxes, "moov/trak/edts")).toThrow();
    const esds = Array.from(find(boxes, "moov/trak/mdia/minf/stbl/stsd/mp4a").body);
    expect(esds.join(",")).toContain([0x05, 5, 0x11, 0x88, 0x56, 0xe5, 0x00].join(","));
  });

  it("handles an empty track", () => {
    const boxes = parseBoxes(join(createM4aMuxer({ sampleRate: 44100, channelCount: 2 }).finish()));
    expect(boxes.map((b) => b.type)).toEqual(["ftyp", "moov", "mdat"]);
  });
});
