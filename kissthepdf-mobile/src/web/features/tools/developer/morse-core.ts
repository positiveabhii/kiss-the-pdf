// Copied from kissthepdf-web/src/features/tools/developer/morse-core.ts by scripts/sync-from-web.mjs (source sha256 4dc17a874122).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * International Morse code (ITU-R M.1677-1) with common extensions, timing
 * (PARIS standard, Farnsworth spacing) and a WAV writer. Pure; tested in
 * morse-core.test.ts.
 */

export const MORSE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---",
  K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-",
  U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-",
  "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--", "/": "-..-.", "(": "-.--.", ")": "-.--.-",
  "&": ".-...", ":": "---...", ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", _: "..--.-", '"': ".-..-.",
  $: "...-..-", "@": ".--.-.", É: "..-..",
};

/** Procedural signals, written <AR> in text. Several share a code with a punctuation mark. */
export const PROSIGNS: Record<string, string> = {
  AR: ".-.-.", AS: ".-...", BT: "-...-", CT: "-.-.-", KN: "-.--.", SK: "...-.-", SN: "...-.", SOS: "...---...", HH: "........",
};

const DECODE = new Map<string, string>();
for (const [k, v] of Object.entries(MORSE)) if (!DECODE.has(v)) DECODE.set(v, k);
const DECODE_PROSIGN = new Map<string, string>(Object.entries(PROSIGNS).map(([k, v]) => [v, `<${k}>`]));

export type MorseSymbols = "ascii" | "unicode";
export type WordGap = "slash" | "pipe" | "newline";

const WORD_SEP: Record<WordGap, string> = { slash: " / ", pipe: " | ", newline: "\n" };

/** Accented Latin letters without their own code fall back to the base letter (Á → A). */
const fold = (ch: string) => (MORSE[ch] ? ch : ch.normalize("NFD").replace(/[\u0300-\u036F]/g, ""));

export type EncodeResult = { morse: string; unknown: string[] };

export function textToMorse(text: string, opts: { symbols?: MorseSymbols; wordGap?: WordGap } = {}): EncodeResult {
  const unknown = new Set<string>();
  const words = text.trim().split(/\s+/).filter(Boolean);
  const encoded = words
    .map((word) => {
      const letters: string[] = [];
      const re = /<([A-Za-z]{2,3})>|[\s\S]/gu;
      let m: RegExpExecArray | null;
      while ((m = re.exec(word))) {
        if (m[1] && PROSIGNS[m[1].toUpperCase()]) {
          letters.push(PROSIGNS[m[1].toUpperCase()]);
          continue;
        }
        const ch = fold(m[0].toUpperCase());
        const code = MORSE[ch];
        if (code) letters.push(code);
        else unknown.add(m[0]);
      }
      return letters.join(" ");
    })
    .filter(Boolean);
  let morse = encoded.join(WORD_SEP[opts.wordGap ?? "slash"]);
  if (opts.symbols === "unicode") morse = morse.replace(/\./g, "·").replace(/-/g, "−");
  return { morse, unknown: [...unknown] };
}

/** True when the input contains only Morse symbols and separators. */
export function looksLikeMorse(input: string): boolean {
  return /[.\-·•−–—_]/.test(input) && /^[\s.\-·•∙−–—_/|]+$/.test(input);
}

export type DecodeResult = { text: string; unknown: string[] };

export function morseToText(input: string, prosigns = false): DecodeResult {
  const norm = input.replace(/[·•∙]/g, ".").replace(/[−–—_]/g, "-");
  const bad = norm.match(/[^\s.\-/|]/);
  if (bad) throw new Error(`"${bad[0]}" is not a Morse symbol. Use dots (.) and dashes (-), with spaces between letters and / between words.`);
  const unknown = new Set<string>();
  const words = norm
    .trim()
    .split(/\s*[/|]\s*|\s*\n\s*|\s{3,}/)
    .filter((w) => w.trim());
  const text = words
    .map((w) =>
      w
        .trim()
        .split(/\s+/)
        .map((code) => {
          const p = prosigns ? DECODE_PROSIGN.get(code) : undefined;
          const ch = p ?? DECODE.get(code) ?? DECODE_PROSIGN.get(code);
          if (ch) return ch;
          unknown.add(code);
          return "�";
        })
        .join("")
    )
    .join(" ");
  return { text, unknown: [...unknown] };
}

/* ---------- Timing ---------- */

export type Timing = { wpm: number; farnsworth?: number };
export type Tone = { start: number; duration: number; char: number };

/**
 * Durations in seconds. PARIS standard: one dot = 1.2 / wpm. With Farnsworth
 * (effective speed s below character speed c), characters keep speed c and the
 * gaps between characters and words stretch: ta = (60c − 37.2s) / (s·c),
 * character gap = 3ta/19, word gap = 7ta/19 (ARRL).
 */
export function timingUnits({ wpm, farnsworth }: Timing) {
  const dot = 1.2 / wpm;
  if (farnsworth && farnsworth < wpm) {
    const c = wpm;
    const s = farnsworth;
    const ta = (60 * c - 37.2 * s) / (s * c);
    return { dot, dash: 3 * dot, symbolGap: dot, charGap: (3 * ta) / 19, wordGap: (7 * ta) / 19 };
  }
  return { dot, dash: 3 * dot, symbolGap: dot, charGap: 3 * dot, wordGap: 7 * dot };
}

/** Tone schedule for Morse text (dots/dashes, letters split by spaces, words by / | or newlines). */
export function schedule(morse: string, timing: Timing): { tones: Tone[]; total: number } {
  const t = timingUnits(timing);
  const norm = morse.replace(/[·•∙]/g, ".").replace(/[−–—_]/g, "-");
  const words = norm
    .trim()
    .split(/\s*[/|]\s*|\s*\n\s*|\s{3,}/)
    .map((w) => w.trim().split(/\s+/).filter(Boolean))
    .filter((w) => w.length);
  const tones: Tone[] = [];
  let now = 0;
  let charIndex = 0;
  words.forEach((letters, wi) => {
    if (wi > 0) now += t.wordGap;
    letters.forEach((code, li) => {
      if (li > 0) now += t.charGap;
      [...code].forEach((sym, si) => {
        if (si > 0) now += t.symbolGap;
        const d = sym === "-" ? t.dash : t.dot;
        tones.push({ start: now, duration: d, char: charIndex });
        now += d;
      });
      charIndex++;
    });
  });
  return { tones, total: now };
}

/* ---------- Audio ---------- */

/** Renders the schedule as 16-bit mono PCM with 5 ms raised-cosine edges (no clicks). */
export function renderPcm(tones: Tone[], total: number, { sampleRate = 22050, frequency = 600, volume = 0.6, tail = 0.25 } = {}): Int16Array {
  const pcm = new Int16Array(Math.ceil((total + tail) * sampleRate));
  const ramp = Math.max(1, Math.round(0.005 * sampleRate));
  for (const tone of tones) {
    const s0 = Math.round(tone.start * sampleRate);
    const n = Math.round(tone.duration * sampleRate);
    for (let k = 0; k < n && s0 + k < pcm.length; k++) {
      const edge = Math.min(k, n - 1 - k);
      const env = edge < ramp ? 0.5 - 0.5 * Math.cos((Math.PI * edge) / ramp) : 1;
      pcm[s0 + k] = Math.round(Math.sin((2 * Math.PI * frequency * (s0 + k)) / sampleRate) * env * volume * 32767);
    }
  }
  return pcm;
}

/** Wraps PCM samples in a canonical 44-byte RIFF/WAVE header. */
export function encodeWav(pcm: Int16Array, sampleRate: number): Uint8Array {
  const data = pcm.length * 2;
  const buf = new ArrayBuffer(44 + data);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + data, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, data, true);
  for (let i = 0; i < pcm.length; i++) v.setInt16(44 + i * 2, pcm[i], true);
  return new Uint8Array(buf);
}
