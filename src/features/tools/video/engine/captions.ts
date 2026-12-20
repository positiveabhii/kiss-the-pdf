/**
 * Caption formats and timing. SRT and WebVTT in and out, and turning a
 * transcript (segments with optional word times) into readable cues. Pure.
 */

import type { CaptionCue } from "./model";
import { uid } from "./model";

const pad = (n: number, w = 2) => String(Math.floor(n)).padStart(w, "0");

/** "00:01:02,500" (SRT) or "00:01:02.500" (VTT). */
export function cueTime(t: number, sep: "," | "."): string {
  const ms = Math.max(0, Math.round(t * 1000));
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}${sep}${pad(ms % 1000, 3)}`;
}

/** Parses "01:02.5", "00:01:02,500", "1:02:03.250" → seconds, or null. */
export function parseCueTime(s: string): number | null {
  const m = /^(?:(\d+):)?(\d{1,2}):(\d{1,2})(?:[.,](\d{1,3}))?$/.exec(s.trim());
  if (!m) return null;
  const [, h, mm, ss, frac] = m;
  return (h ? parseInt(h, 10) * 3600 : 0) + parseInt(mm, 10) * 60 + parseInt(ss, 10) + (frac ? parseInt(frac.padEnd(3, "0"), 10) / 1000 : 0);
}

const sorted = (cues: CaptionCue[]) => [...cues].filter((c) => c.end > c.start && c.text.trim()).sort((a, b) => a.start - b.start);

export function toSrt(cues: CaptionCue[]): string {
  return sorted(cues)
    .map((c, i) => `${i + 1}\n${cueTime(c.start, ",")} --> ${cueTime(c.end, ",")}\n${c.text.trim()}\n`)
    .join("\n");
}

export function toVtt(cues: CaptionCue[]): string {
  const body = sorted(cues)
    .map((c) => `${cueTime(c.start, ".")} --> ${cueTime(c.end, ".")}\n${c.text.trim().replace(/-->/g, "->")}\n`)
    .join("\n");
  return `WEBVTT\n\n${body}`;
}

/** Reads SRT or WebVTT (detected from the content). Styling tags are stripped; cue settings ignored. */
export function parseSubtitles(text: string): CaptionCue[] {
  const src = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const blocks = src.split(/\n{2,}/);
  const cues: CaptionCue[] = [];
  for (const block of blocks) {
    const lines = block.split("\n").filter((l, i, a) => l.trim() || i < a.length - 1);
    const idx = lines.findIndex((l) => l.includes("-->"));
    if (idx < 0) continue;
    const [a, rest] = lines[idx].split("-->");
    const start = parseCueTime(a);
    const end = parseCueTime(rest.trim().split(/\s+/)[0] ?? "");
    if (start == null || end == null || end <= start) continue;
    const body = lines
      .slice(idx + 1)
      .join("\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\{\\[^}]*\}/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&nbsp;/g, " ")
      .trim();
    if (body) cues.push({ id: uid("q"), start, end, text: body });
  }
  return sorted(cues);
}

export interface Word {
  text: string;
  start: number;
  end: number;
}

export interface Segment {
  start: number;
  end: number;
  text: string;
  words?: Word[];
}

export interface CueRules {
  /** Characters per line. */
  maxChars: number;
  lines: number;
  /** Longest a cue stays up, seconds. */
  maxDuration: number;
  /** Shortest, seconds (short cues are extended when there is room). */
  minDuration: number;
}

export const DEFAULT_CUE_RULES: CueRules = { maxChars: 42, lines: 2, maxDuration: 6, minDuration: 0.8 };

/** Words of a segment; without word times, times are spread by character count. */
export function segmentWords(seg: Segment): Word[] {
  if (seg.words?.length) return seg.words.filter((w) => w.text.trim());
  const tokens = seg.text.split(/\s+/).filter(Boolean);
  const total = tokens.reduce((n, w) => n + w.length + 1, 0) || 1;
  const span = Math.max(0, seg.end - seg.start);
  let t = seg.start;
  return tokens.map((w) => {
    const d = (span * (w.length + 1)) / total;
    const word = { text: w, start: t, end: t + d };
    t += d;
    return word;
  });
}

/** Balanced line break of a cue's text into at most `lines` lines of `maxChars`. */
export function breakLines(text: string, maxChars: number, lines: number): string {
  const words = text.split(/\s+/).filter(Boolean);
  if (lines < 2 || text.length <= maxChars) return words.join(" ");
  // Choose the split that makes the two lines most even.
  let best = words.join(" ");
  let bestScore = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    if (a.length > maxChars || b.length > maxChars) continue;
    const score = Math.abs(a.length - b.length);
    if (score < bestScore) {
      bestScore = score;
      best = `${a}\n${b}`;
    }
  }
  return best;
}

/**
 * Groups transcript words into cues that respect line length, line count and
 * duration, breaking preferably after punctuation or at pauses.
 */
export function buildCues(segments: Segment[], rules: CueRules = DEFAULT_CUE_RULES): CaptionCue[] {
  const words = segments.flatMap(segmentWords).sort((a, b) => a.start - b.start);
  const cap = rules.maxChars * rules.lines;
  const cues: CaptionCue[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    const text = cur.map((w) => w.text.trim()).join(" ");
    cues.push({ id: uid("q"), start: cur[0].start, end: cur[cur.length - 1].end, text: breakLines(text, rules.maxChars, rules.lines) });
    cur = [];
  };
  for (const w of words) {
    if (cur.length) {
      const prev = cur[cur.length - 1];
      const len = cur.map((x) => x.text).join(" ").length + 1 + w.text.length;
      const pause = w.start - prev.end > 0.6;
      const tooLong = w.end - cur[0].start > rules.maxDuration;
      const sentenceEnd = /[.!?…]["')\]]?$/.test(prev.text);
      if (len > cap || pause || tooLong || (sentenceEnd && len > rules.maxChars * 0.5)) flush();
    }
    cur.push(w);
  }
  flush();
  // Extend short cues into the following gap, never overlapping the next cue.
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    const next = cues[i + 1];
    if (c.end - c.start < rules.minDuration) c.end = Math.min(c.start + rules.minDuration, next ? next.start : Infinity);
    if (next && c.end > next.start) c.end = next.start;
  }
  return cues.filter((c) => c.end > c.start);
}

/** Moves every cue by `delta` seconds, dropping cues pushed before 0. */
export function shiftCues(cues: CaptionCue[], delta: number): CaptionCue[] {
  return cues.map((c) => ({ ...c, start: c.start + delta, end: c.end + delta })).filter((c) => c.end > 0).map((c) => ({ ...c, start: Math.max(0, c.start) }));
}

/** Plain transcript text with [m:ss] stamps, for AI prompts and download. */
export function transcriptText(cues: CaptionCue[], stamps = true): string {
  return sorted(cues)
    .map((c) => {
      const m = Math.floor(c.start / 60);
      const s = Math.floor(c.start % 60);
      const text = c.text.replace(/\n/g, " ");
      return stamps ? `[${m}:${String(s).padStart(2, "0")}] ${text}` : text;
    })
    .join("\n");
}
