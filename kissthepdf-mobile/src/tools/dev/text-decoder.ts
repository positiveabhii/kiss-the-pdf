/**
 * Some copied website cores use `new TextDecoder("utf-8", { fatal })`. Hermes
 * ships TextEncoder, but older Hermes builds have no TextDecoder. This installs
 * a small, spec-following UTF-8-only decoder when (and only when) it's missing.
 * Import it for its side effect before any core that decodes bytes.
 */

type DecodeOptions = { fatal?: boolean; ignoreBOM?: boolean };

/** Decodes UTF-8. With fatal, invalid input throws a TypeError (like the platform decoder). */
export function decodeUtf8(bytes: Uint8Array, fatal = false, ignoreBOM = false): string {
  let out = "";
  let i = 0;
  const n = bytes.length;
  if (!ignoreBOM && n >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) i = 3;
  const bad = () => {
    if (fatal) throw new TypeError("The encoded data was not valid utf-8");
    out += "�";
  };
  const chunk: number[] = [];
  const flush = () => {
    if (chunk.length) {
      out += String.fromCodePoint(...chunk);
      chunk.length = 0;
    }
  };
  while (i < n) {
    const b = bytes[i];
    if (b < 0x80) {
      chunk.push(b);
      i++;
    } else {
      let need = 0;
      let cp = 0;
      let lower = 0x80;
      let upper = 0xbf;
      if (b >= 0xc2 && b <= 0xdf) {
        need = 1;
        cp = b & 0x1f;
      } else if (b >= 0xe0 && b <= 0xef) {
        need = 2;
        cp = b & 0x0f;
        if (b === 0xe0) lower = 0xa0;
        if (b === 0xed) upper = 0x9f;
      } else if (b >= 0xf0 && b <= 0xf4) {
        need = 3;
        cp = b & 0x07;
        if (b === 0xf0) lower = 0x90;
        if (b === 0xf4) upper = 0x8f;
      } else {
        flush();
        bad();
        i++;
        continue;
      }
      let j = 1;
      let ok = true;
      for (; j <= need; j++) {
        const c = bytes[i + j];
        if (c === undefined || c < lower || c > upper) {
          ok = false;
          break;
        }
        lower = 0x80;
        upper = 0xbf;
        cp = (cp << 6) | (c & 0x3f);
      }
      if (!ok) {
        flush();
        bad();
        i += j; // skip the maximal invalid subpart, as the WHATWG decoder does
        continue;
      }
      chunk.push(cp);
      i += need + 1;
    }
    if (chunk.length > 4096) flush();
  }
  flush();
  return out;
}

class Utf8Decoder {
  readonly encoding = "utf-8";
  readonly fatal: boolean;
  readonly ignoreBOM: boolean;
  constructor(label = "utf-8", options: DecodeOptions = {}) {
    if (!/^(utf-?8|unicode-1-1-utf-8)$/i.test(label.trim())) throw new RangeError(`This app can only decode UTF-8 text (asked for "${label}").`);
    this.fatal = !!options.fatal;
    this.ignoreBOM = !!options.ignoreBOM;
  }
  decode(input?: ArrayBuffer | ArrayBufferView): string {
    if (!input) return "";
    const bytes = input instanceof Uint8Array ? input : ArrayBuffer.isView(input) ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength) : new Uint8Array(input);
    return decodeUtf8(bytes, this.fatal, this.ignoreBOM);
  }
}

const g = globalThis as unknown as { TextDecoder?: unknown };
if (typeof g.TextDecoder === "undefined") g.TextDecoder = Utf8Decoder;
