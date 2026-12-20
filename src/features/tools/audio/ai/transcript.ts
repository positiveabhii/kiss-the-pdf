/**
 * Transcripts for the audio editor: the data model, subtitle export
 * (TXT / SRT / VTT / JSON), import, filler / repeat / pause detection, word
 * ranges for "delete words to cut audio", and keeping the transcript aligned
 * after the host ripple-deletes those ranges. Pure, no DOM.
 *
 * All times are seconds on the editor's timeline.
 */

export interface Word {
  text: string;
  start: number;
  end: number;
  confidence?: number;
}

export interface Segment {
  start: number;
  end: number;
  text: string;
  /** The segment's words, in order (the same objects as in `Transcript.words`). */
  words: Word[];
}

export interface Transcript {
  language?: string;
  segments: Segment[];
  /** Every word in order; word indexes everywhere refer to this list. */
  words: Word[];
  /** Who made it: "openai", "custom", "gemini", "import"… */
  provider: string;
  model: string;
  /** Word times were estimated (Gemini, imported subtitles), so cuts by word can be off a little. */
  approximateTimes: boolean;
  /** No times at all (a plain-text import): text features only, no cutting or subtitles. */
  untimed?: boolean;
}

export interface TimeRange {
  start: number;
  end: number;
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af\uf900-\ufaff]/;
const NO_SPACE_BEFORE = /^[,.;:!?%)\]}»”’…、。，．！？：；]/;

/** Join word texts with spaces, except before punctuation and between CJK characters. */
export function joinWords(words: readonly { text: string }[]): string {
  let out = "";
  for (const w of words) {
    const t = w.text.trim();
    if (!t) continue;
    if (!out) out = t;
    else if (NO_SPACE_BEFORE.test(t) || (CJK.test(out.slice(-1)) && CJK.test(t[0]))) out += t;
    else out += ` ${t}`;
  }
  return out;
}

/** "Um," → "um"; "I'm" → "i'm". Used to compare words. */
export function normWord(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

const round3 = (n: number) => Math.round(n * 1000) / 1000;

/** Merge overlapping or touching ranges and drop empty ones. */
export function mergeRanges(ranges: readonly TimeRange[], gap = 0.001): TimeRange[] {
  const sorted = ranges.filter((r) => r.end - r.start > 1e-6).map((r) => ({ start: r.start, end: r.end })).sort((a, b) => a.start - b.start);
  const out: TimeRange[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && r.start <= last.end + gap) last.end = Math.max(last.end, r.end);
    else out.push(r);
  }
  return out;
}

/** Index of the word playing at `t` (or the last one that started before it); -1 before the first. */
export function wordAt(words: readonly Word[], t: number): number {
  let lo = 0;
  let hi = words.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (words[mid].start <= t) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found;
}

/** Spread a segment's text over its time span by character count (estimated word times). */
export function estimateWords(text: string, start: number, end: number): Word[] {
  const tokens = text.split(/\s+/).filter(Boolean);
  // CJK text often has no spaces: treat each character as a token.
  const parts = tokens.length === 1 && CJK.test(tokens[0]) && tokens[0].length > 1 ? [...tokens[0]] : tokens;
  const total = parts.reduce((n, p) => n + p.length + 1, 0);
  const span = Math.max(0, end - start);
  const out: Word[] = [];
  let at = 0;
  for (const p of parts) {
    const a = start + (span * at) / total;
    at += p.length + 1;
    const b = start + (span * (at - 1)) / total;
    out.push({ text: p, start: round3(a), end: round3(Math.max(a, b)) });
  }
  return out;
}

/** Build a transcript from segments, keeping `words` and `segment.words` consistent. */
export function fromSegments(segments: Segment[], meta: Omit<Transcript, "segments" | "words">): Transcript {
  const segs = segments.map((s) => ({ ...s, words: [...s.words] }));
  return { ...meta, segments: segs, words: segs.flatMap((s) => s.words) };
}

/**
 * Give a segment's words the punctuation and casing of the segment text.
 * Whisper's word list has bare words ("hello") while the segment has
 * "Hello, world."; tokens are matched in order by their normalized form.
 */
export function alignPunctuation(segmentText: string, words: Word[]): Word[] {
  const tokens = segmentText.split(/\s+/).filter(Boolean);
  if (!tokens.length || !words.length) return words;
  if (tokens.length === words.length) return words.map((w, i) => ({ ...w, text: tokens[i] }));
  const out = words.map((w) => ({ ...w, text: w.text.trim() }));
  let ti = 0;
  for (const w of out) {
    const target = normWord(w.text);
    if (!target) continue;
    for (let look = ti; look < Math.min(tokens.length, ti + 3); look++) {
      if (normWord(tokens[look]) === target) {
        w.text = tokens[look];
        ti = look + 1;
        break;
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

function clock(t: number, sep: "," | "."): string {
  const ms = Math.max(0, Math.round(t * 1000));
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  const r = ms % 1000;
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${p(h)}:${p(m)}:${p(s)}${sep}${p(r, 3)}`;
}

/** "00:01:02,500" (SRT). */
export const srtTime = (t: number) => clock(t, ",");
/** "00:01:02.500" (WebVTT). */
export const vttTime = (t: number) => clock(t, ".");

/** "1:02" or "1:02:03" for display and prompts. */
export function shortTime(t: number): string {
  const s = Math.max(0, Math.floor(t));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

export interface CueOptions {
  /** Characters per line (default 42). */
  lineLength?: number;
  /** Lines per cue (default 2). */
  maxLines?: number;
  /** Longest cue in seconds when word times allow a split (default 7). */
  maxCueSec?: number;
}

export interface Cue {
  start: number;
  end: number;
  lines: string[];
}

/** Wrap text into at most `maxLines` balanced lines of about `lineLength` characters. */
export function wrapLines(text: string, lineLength = 42, maxLines = 2): string[] {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= lineLength || maxLines < 2) return t ? [t] : [];
  const words = t.split(" ");
  if (maxLines === 2) {
    // Balanced split: the break that makes the longer line shortest.
    let best = -1;
    let bestLen = Infinity;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(" ").length;
      const b = t.length - a - 1;
      const longest = Math.max(a, b);
      if (longest < bestLen) {
        bestLen = longest;
        best = i;
      }
    }
    if (best < 0) return [t];
    return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
  }
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur && cur.length + 1 + w.length > lineLength && lines.length < maxLines - 1) {
      lines.push(cur);
      cur = w;
    } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Split segments into subtitle cues that fit `maxLines` × `lineLength` (by words, with their times). */
export function toCues(t: Transcript, opts: CueOptions = {}): Cue[] {
  const lineLength = opts.lineLength ?? 42;
  const maxLines = opts.maxLines ?? 2;
  const maxCueSec = opts.maxCueSec ?? 7;
  const budget = lineLength * maxLines;
  const cues: Cue[] = [];
  for (const seg of t.segments) {
    const text = seg.text.replace(/\s+/g, " ").trim();
    if (!text) continue;
    const words = seg.words.length ? seg.words : estimateWords(text, seg.start, seg.end);
    const fits = (ws: Word[]) => {
      const s = joinWords(ws);
      return s.length <= budget && wrapLines(s, lineLength, maxLines).every((l) => l.length <= lineLength + 8);
    };
    if (text.length <= budget && fits(words) && seg.end - seg.start <= maxCueSec + 1e-9) {
      cues.push({ start: seg.start, end: seg.end, lines: wrapLines(text, lineLength, maxLines) });
      continue;
    }
    let group: Word[] = [];
    const flush = () => {
      if (!group.length) return;
      cues.push({ start: group[0].start, end: group[group.length - 1].end, lines: wrapLines(joinWords(group), lineLength, maxLines) });
      group = [];
    };
    for (const w of words) {
      if (group.length && (!fits([...group, w]) || w.end - group[0].start > maxCueSec)) flush();
      group.push(w);
    }
    flush();
  }
  // Cues must not overlap and must last a little.
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    const next = cues[i + 1];
    if (next && c.end > next.start) c.end = next.start;
    if (c.end <= c.start) c.end = c.start + 0.001;
  }
  return cues;
}

/** Plain text: one segment per line. */
export function toTxt(t: Transcript): string {
  return t.segments.map((s) => s.text.trim()).filter(Boolean).join("\n") + "\n";
}

/** SubRip subtitles. */
export function toSrt(t: Transcript, opts?: CueOptions): string {
  return toCues(t, opts)
    .map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.lines.join("\n")}\n`)
    .join("\n");
}

/** WebVTT subtitles. */
export function toVtt(t: Transcript, opts?: CueOptions): string {
  return `WEBVTT\n\n${toCues(t, opts)
    .map((c) => `${vttTime(c.start)} --> ${vttTime(c.end)}\n${c.lines.join("\n")}\n`)
    .join("\n")}`;
}

/** The transcript as JSON (re-importable, word times included). */
export function toJson(t: Transcript): string {
  return JSON.stringify(t, null, 2);
}

// ---------------------------------------------------------------------------
// Import
// ---------------------------------------------------------------------------

function parseClock(s: string): number {
  const m = /^(?:(\d+):)?(\d{1,2}):(\d{1,2})(?:[.,](\d{1,3}))?$/.exec(s.trim());
  if (!m) return NaN;
  const [, h, mm, ss, frac] = m;
  return Number(h ?? 0) * 3600 + Number(mm) * 60 + Number(ss) + (frac ? Number(frac.padEnd(3, "0")) / 1000 : 0);
}

/** Seconds from a number or a "1:02.5" / "00:01:02,500" string; NaN if neither. */
export function parseTime(v: unknown): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : NaN;
  if (typeof v !== "string") return NaN;
  const s = v.trim().replace(/s$/i, "");
  if (/^\d+(\.\d+)?$/.test(s)) return Number(s);
  return parseClock(s);
}

/** SRT or WebVTT text → transcript with estimated word times. */
export function parseSubtitles(text: string): Transcript {
  const blocks = text.replace(/\r\n?/g, "\n").replace(/^\uFEFF/, "").split(/\n{2,}/);
  const segments: Segment[] = [];
  for (const block of blocks) {
    const lines = block.split("\n").filter((l) => l.trim() !== "");
    const ti = lines.findIndex((l) => l.includes("-->"));
    if (ti < 0) continue;
    const [a, b] = lines[ti].split("-->");
    const start = parseClock(a);
    const end = parseClock((b ?? "").trim().split(/\s+/)[0] ?? "");
    if (!Number.isFinite(start) || !Number.isFinite(end)) continue;
    const body = lines
      .slice(ti + 1)
      .join(" ")
      .replace(/<[^>]+>/g, "")
      .replace(/\{\\[^}]*\}/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!body) continue;
    segments.push({ start, end: Math.max(start, end), text: body, words: estimateWords(body, start, Math.max(start, end)) });
  }
  return fromSegments(segments, { provider: "import", model: "subtitles", approximateTimes: true });
}

/** Plain text → an untimed transcript (one segment per non-empty line). */
export function parsePlainText(text: string): Transcript {
  const segments = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => ({ start: 0, end: 0, text: line, words: line.split(/\s+/).map((w) => ({ text: w, start: 0, end: 0 })) }));
  return fromSegments(segments, { provider: "import", model: "text", approximateTimes: true, untimed: true });
}

const num = (v: unknown, fallback = NaN) => {
  const n = parseTime(v);
  return Number.isFinite(n) ? n : fallback;
};

/** This tool's JSON, or a Whisper `verbose_json` response. */
export function parseTranscriptJson(value: unknown, provider = "import", model = "json"): Transcript {
  if (!value || typeof value !== "object") throw new Error("This JSON isn't a transcript.");
  const o = value as Record<string, unknown>;
  const rawSegs = Array.isArray(o.segments) ? o.segments : [];
  const rawWords = (Array.isArray(o.words) ? o.words : []) as Record<string, unknown>[];
  const allWords: Word[] = rawWords
    .map((w) => ({ text: String(w.word ?? w.text ?? "").trim(), start: num(w.start), end: num(w.end), ...(typeof w.confidence === "number" ? { confidence: w.confidence } : {}) }))
    .filter((w) => w.text && Number.isFinite(w.start) && Number.isFinite(w.end));
  let approximate = o.approximateTimes === true;
  const untimed = o.untimed === true;
  const segments: Segment[] = [];
  let wi = 0;
  let usedFlat = false;
  for (const raw of rawSegs as Record<string, unknown>[]) {
    const start = num(raw.start, 0);
    const end = Math.max(start, num(raw.end, start));
    const text = String(raw.text ?? "").trim();
    let words: Word[] = [];
    if (Array.isArray(raw.words) && raw.words.length) {
      words = (raw.words as Record<string, unknown>[])
        .map((w) => ({ text: String(w.text ?? w.word ?? "").trim(), start: num(w.start), end: num(w.end), ...(typeof w.confidence === "number" ? { confidence: w.confidence } : {}) }))
        .filter((w) => w.text && Number.isFinite(w.start) && Number.isFinite(w.end));
    } else if (allWords.length) {
      usedFlat = true;
      // Whisper: words are a flat list; give each segment the words that start inside it.
      while (wi < allWords.length && allWords[wi].start < end - 1e-3) words.push(allWords[wi++]);
      words = alignPunctuation(text, words);
    }
    if (!words.length && text) {
      words = untimed ? text.split(/\s+/).map((w) => ({ text: w, start: 0, end: 0 })) : estimateWords(text, start, end);
      if (!untimed) approximate = true;
    }
    if (!text && !words.length) continue;
    segments.push({ start, end, text: text || joinWords(words), words });
  }
  // Words left after the last segment (or no segments at all).
  if (usedFlat && wi < allWords.length && segments.length) segments[segments.length - 1].words.push(...allWords.slice(wi));
  if (!segments.length) {
    if (allWords.length) segments.push({ start: allWords[0].start, end: allWords[allWords.length - 1].end, text: joinWords(allWords), words: allWords });
    else if (typeof o.text === "string" && o.text.trim()) return parsePlainText(o.text);
    else throw new Error("This JSON has no transcript segments.");
  }
  return fromSegments(segments, {
    language: typeof o.language === "string" ? o.language : undefined,
    provider: typeof o.provider === "string" ? o.provider : provider,
    model: typeof o.model === "string" ? o.model : model,
    approximateTimes: approximate,
    ...(untimed ? { untimed: true } : {}),
  });
}

/** Import a transcript file by extension (or content): .srt, .vtt, .json, anything else as text. */
export function importTranscript(text: string, fileName = ""): Transcript {
  const ext = /\.([a-z0-9]+)$/i.exec(fileName)?.[1]?.toLowerCase();
  const trimmed = text.trim();
  let t: Transcript;
  if (ext === "json" || (!ext && /^[{[]/.test(trimmed))) t = parseTranscriptJson(JSON.parse(trimmed));
  else if (ext === "srt" || ext === "vtt" || /-->/.test(trimmed.slice(0, 2000))) t = parseSubtitles(text);
  else t = parsePlainText(text);
  if (!t.words.length) throw new Error("No transcript text found in this file.");
  return t;
}

// ---------------------------------------------------------------------------
// Chunks
// ---------------------------------------------------------------------------

/** Join per-piece transcripts, shifting each by its offset on the timeline. */
export function mergeChunks(chunks: readonly { offset: number; transcript: Transcript }[]): Transcript {
  const segments: Segment[] = [];
  let lastEnd = 0;
  for (const { offset, transcript } of [...chunks].sort((a, b) => a.offset - b.offset)) {
    for (const s of transcript.segments) {
      const words = s.words.map((w) => {
        const start = Math.max(round3(w.start + offset), lastEnd);
        const end = Math.max(start, round3(w.end + offset));
        lastEnd = end;
        return { ...w, start, end };
      });
      const start = words.length ? Math.min(words[0].start, round3(s.start + offset)) : round3(s.start + offset);
      segments.push({ start, end: Math.max(start, round3(s.end + offset), words[words.length - 1]?.end ?? 0), text: s.text, words });
    }
  }
  const first = chunks[0]?.transcript;
  return fromSegments(segments, {
    language: chunks.find((c) => c.transcript.language)?.transcript.language,
    provider: first?.provider ?? "",
    model: first?.model ?? "",
    approximateTimes: chunks.some((c) => c.transcript.approximateTimes),
  });
}

// ---------------------------------------------------------------------------
// Fillers, repeats, pauses
// ---------------------------------------------------------------------------

/** Filler sounds flagged by default. */
export const DEFAULT_FILLERS = ["um", "umm", "uh", "uhh", "uhm", "erm", "ah", "hmm", "mm", "mhm"];
/** Words that are fillers only sometimes; off by default, offered as an option. */
export const LOOSE_FILLERS = ["like", "you know", "i mean", "sort of", "kind of", "basically"];

export interface FillerOptions {
  /** Filler words and phrases (lower case; phrases match consecutive words). */
  words?: string[];
  /** Flag immediate repeats like "I I" or "the the" (default true). */
  repeats?: boolean;
  /** Flag pauses between words longer than this (seconds; default 1.2; 0 = off). */
  pausesOverSec?: number;
  /** How much of a flagged pause to keep (seconds; default 0.3). */
  keepPauseSec?: number;
}

export interface Candidate {
  kind: "filler" | "repeat" | "pause";
  start: number;
  end: number;
  text: string;
  selected: boolean;
  /** Words this candidate removes (fillers and repeats). */
  wordIndexes: number[];
  /** "rules" (found here) or "ai" (suggested by a model, never pre-selected). */
  source?: "rules" | "ai";
  /** Why the model flagged it. */
  note?: string;
}

/** Find fillers, immediate repeats and long pauses. Times come from `rangesForWords`, so a cut never eats a neighbour. */
export function findFillers(t: Transcript, opts: FillerOptions = {}): Candidate[] {
  if (t.untimed) return [];
  const fillers = (opts.words ?? DEFAULT_FILLERS).map((p) => p.toLowerCase().split(/\s+/).filter(Boolean)).filter((p) => p.length);
  const repeats = opts.repeats ?? true;
  const pauseOver = opts.pausesOverSec ?? 1.2;
  const keep = Math.max(0, opts.keepPauseSec ?? 0.3);
  const ws = t.words;
  const norms = ws.map((w) => normWord(w.text));
  const out: Candidate[] = [];
  const taken = new Set<number>();
  const add = (kind: "filler" | "repeat", idx: number[]) => {
    idx.forEach((i) => taken.add(i));
    const [r] = rangesForWords(t, idx);
    if (r) out.push({ kind, start: r.start, end: r.end, text: joinWords(idx.map((i) => ws[i])), selected: true, wordIndexes: idx, source: "rules" });
  };

  for (let i = 0; i < ws.length; i++) {
    if (taken.has(i) || !norms[i]) continue;
    const phrase = fillers.find((p) => p.every((w, k) => norms[i + k] === w));
    if (phrase) {
      const idx = phrase.map((_, k) => i + k);
      add("filler", idx);
      i += phrase.length - 1;
      continue;
    }
    if (!repeats) continue;
    // "the the" (remove the first), "I was I was" (remove the first pair).
    for (const n of [2, 1]) {
      if (i + 2 * n > ws.length) continue;
      let same = true;
      for (let k = 0; k < n; k++) if (!norms[i + k] || norms[i + k] !== norms[i + n + k]) same = false;
      if (same && (n === 1 || norms[i] !== norms[i + 1])) {
        add("repeat", Array.from({ length: n }, (_, k) => i + k));
        i += n - 1;
        break;
      }
    }
  }

  if (pauseOver > 0) {
    for (let i = 0; i + 1 < ws.length; i++) {
      const gap = ws[i + 1].start - ws[i].end;
      if (gap <= pauseOver || gap <= keep) continue;
      const start = round3(ws[i].end + keep / 2);
      const end = round3(ws[i + 1].start - keep / 2);
      if (end - start > 0.05) out.push({ kind: "pause", start, end, text: `${(gap).toFixed(1)} s pause`, selected: true, wordIndexes: [], source: "rules" });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

/**
 * Timeline ranges that remove the given words. Adjacent indexes merge into
 * one range; each range is padded a little (`pad` seconds) into the silence
 * around it but never into a neighbouring word. Empty for untimed transcripts.
 */
export function rangesForWords(t: Transcript, wordIndexes: readonly number[], opts: { pad?: number; duration?: number } = {}): TimeRange[] {
  if (t.untimed) return [];
  const pad = opts.pad ?? 0.04;
  const ws = t.words;
  const idx = [...new Set(wordIndexes)].filter((i) => Number.isInteger(i) && i >= 0 && i < ws.length).sort((a, b) => a - b);
  const out: TimeRange[] = [];
  let k = 0;
  while (k < idx.length) {
    let j = k;
    while (j + 1 < idx.length && idx[j + 1] === idx[j] + 1) j++;
    const first = idx[k];
    const last = idx[j];
    const prevEnd = first > 0 ? ws[first - 1].end : 0;
    const nextStart = last + 1 < ws.length ? ws[last + 1].start : (opts.duration ?? Infinity);
    const start = Math.max(prevEnd, Math.min(ws[first].start, ws[first].start - pad), 0);
    let end = Math.min(nextStart, ws[last].end + pad);
    if (opts.duration !== undefined) end = Math.min(end, opts.duration);
    if (end > start) out.push({ start: round3(start), end: round3(end) });
    k = j + 1;
  }
  return mergeRanges(out);
}

/**
 * The transcript after the timeline lost `removed` (ripple delete): words
 * inside a removed range are dropped, later times shift left, and segment
 * text is rebuilt from the words that remain.
 */
export function rippleTranscript(t: Transcript, removed: readonly TimeRange[]): Transcript {
  const ranges = mergeRanges(removed);
  if (!ranges.length || t.untimed) return t;
  const shift = (x: number) => {
    let d = 0;
    for (const r of ranges) {
      if (x <= r.start) break;
      d += Math.min(x, r.end) - r.start;
    }
    return round3(x - d);
  };
  const segments: Segment[] = [];
  for (const s of t.segments) {
    const kept: Word[] = [];
    for (const w of s.words) {
      const len = w.end - w.start;
      const start = shift(w.start);
      const end = shift(w.end);
      // Keep a word if at least half of it (or, for zero-length words, its time) survives.
      const survives = len > 1e-6 ? end - start >= len * 0.5 - 1e-6 : !ranges.some((r) => w.start > r.start && w.start < r.end);
      if (survives) kept.push({ ...w, start, end });
    }
    if (s.words.length && !kept.length) continue;
    const start = shift(s.start);
    const end = shift(s.end);
    if (!s.words.length && end - start < 0.05) continue;
    const text = kept.length === s.words.length ? s.text : joinWords(kept);
    segments.push({ start: kept.length ? Math.min(start, kept[0].start) : start, end: kept.length ? Math.max(end, kept[kept.length - 1].end) : end, text, words: kept });
  }
  return fromSegments(segments, { language: t.language, provider: t.provider, model: t.model, approximateTimes: t.approximateTimes });
}

// ---------------------------------------------------------------------------
// Chapters and prompt text
// ---------------------------------------------------------------------------

export interface Chapter {
  time: number;
  title: string;
}

/** Chapters → editor markers: sorted, within the timeline, no two within 1 s. */
export function chaptersToMarkers(chapters: readonly Chapter[], duration = Infinity): { time: number; label: string }[] {
  const out: { time: number; label: string }[] = [];
  for (const c of [...chapters].filter((c) => Number.isFinite(c.time)).sort((a, b) => a.time - b.time)) {
    const time = round3(Math.min(Math.max(0, c.time), Number.isFinite(duration) ? duration : c.time));
    const label = c.title.replace(/\s+/g, " ").trim().slice(0, 80);
    if (!label) continue;
    if (out.length && time - out[out.length - 1].time < 1) continue;
    out.push({ time, label });
  }
  return out;
}

/** "[1:02] text" per segment (no times for untimed transcripts), for prompts. */
export function timedText(t: Transcript): string {
  return t.segments.map((s) => (t.untimed ? s.text.trim() : `[${shortTime(s.start)}] ${s.text.trim()}`)).join("\n");
}

/** Replace segment texts (same timings), e.g. with a translation. Word times are estimated inside each segment. */
export function withSegmentTexts(t: Transcript, texts: readonly (string | null | undefined)[], language?: string): Transcript {
  const segments = t.segments.map((s, i) => {
    const text = texts[i]?.trim() ? texts[i]!.trim() : s.text;
    const words = t.untimed ? text.split(/\s+/).map((w) => ({ text: w, start: 0, end: 0 })) : estimateWords(text, s.start, s.end);
    return { start: s.start, end: s.end, text, words };
  });
  return fromSegments(segments, { language: language ?? t.language, provider: t.provider, model: t.model, approximateTimes: true, ...(t.untimed ? { untimed: true } : {}) });
}
