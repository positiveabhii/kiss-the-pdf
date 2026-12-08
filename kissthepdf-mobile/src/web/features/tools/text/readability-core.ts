// Copied from kissthepdf-web/src/features/tools/text/readability-core.ts by scripts/sync-from-web.mjs (source sha256 8904a53a4aa8).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Readability: the six standard English formulas plus a sentence-by-sentence
 * breakdown (long sentences, passive voice, adverbs, complex words).
 *
 *   Flesch Reading Ease  = 206.835 − 1.015 × (words / sentences) − 84.6 × (syllables / words)
 *   Flesch–Kincaid grade = 0.39 × (words / sentences) + 11.8 × (syllables / words) − 15.59
 *   Gunning Fog          = 0.4 × [(words / sentences) + 100 × (complex words / words)]
 *   SMOG                 = 1.0430 × √(polysyllables × 30 / sentences) + 3.1291
 *   Coleman–Liau         = 0.0588 × L − 0.296 × S − 15.8   (L letters, S sentences per 100 words)
 *   ARI                  = 4.71 × (characters / words) + 0.5 × (words / sentences) − 21.43
 */

import { syllables, words } from "@web/features/tools/everyday/text-core";

const ABBREV = /\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|e\.g|i\.e|Inc|Ltd|No|Fig|approx|Mt|Gen|Col|Lt|Sgt|Rev|Hon)\./gi;

/** Split text into sentences (keeps the original text of each). */
export function splitSentences(text: string): string[] {
  const out: string[] = [];
  for (const para of text.replace(/\r\n?/g, "\n").split(/\n\s*\n|\n(?=\s*(?:[-*•]|\d+[.)])\s)/)) {
    const t = para.replace(/\s*\n\s*/g, " ").trim();
    if (!t) continue;
    const masked = t.replace(ABBREV, (m) => m.replace(/\./g, "\u0001")).replace(/\b([A-Z])\.(?=\s?[A-Z]\.)/g, "$1\u0001");
    const parts = masked.split(/(?<=[.!?…]+["'”’)\]]?)\s+(?!\p{Ll})|(?<=[。！？])/u);
    for (const p of parts) {
      const s = p.replace(/\u0001/g, ".").trim();
      if (/[\p{L}\p{N}]/u.test(s)) out.push(s);
    }
  }
  return out;
}

const PASSIVE = /\b(?:am|is|are|was|were|be|been|being|get|gets|got|gotten)\s+(?:\w+ly\s+)?(?:\w+ed|been|born|brought|built|bought|caught|chosen|done|drawn|driven|eaten|fallen|felt|found|forgotten|given|gone|grown|heard|held|hidden|hit|hurt|kept|known|laid|led|left|lent|lost|made|meant|met|paid|put|read|ridden|run|said|seen|sent|set|shown|shut|sold|spent|spoken|stolen|struck|sung|taken|taught|thought|thrown|told|understood|won|worn|written)\b/i;
const NOT_ADVERB = new Set(["only", "early", "family", "reply", "supply", "apply", "fly", "july", "italy", "holy", "ugly", "silly", "jelly", "belly", "bully", "rely", "ally", "lily", "daily", "weekly", "monthly", "yearly", "friendly", "lovely", "likely", "lonely", "costly", "elderly", "orderly", "assembly", "anomaly", "melancholy", "comply", "multiply", "imply"]);

const isComplex = (w: string) => !w.includes("-") && syllables(w.replace(/(?:es|ed|ing)$/i, "")) >= 3;

export type SentenceInfo = {
  text: string;
  words: number;
  /** Flesch–Kincaid grade of this sentence alone. */
  grade: number;
  level: "ok" | "hard" | "very-hard";
  passive: boolean;
  adverbs: string[];
  complex: string[];
};

export type Scores = {
  fleschEase: number;
  fleschKincaid: number;
  gunningFog: number;
  smog: number;
  colemanLiau: number;
  ari: number;
  /** Mean of the five grade-level formulas. */
  averageGrade: number;
};

export type Readability = {
  words: number;
  sentences: number;
  syllables: number;
  letters: number;
  complexWords: number;
  polysyllables: number;
  paragraphs: number;
  scores: Scores | null;
  sentenceList: SentenceInfo[];
  hardSentences: number;
  veryHardSentences: number;
  passiveSentences: number;
  adverbs: number;
  readingMinutes: number;
  speakingMinutes: number;
};

const round1 = (n: number) => Math.round(n * 10) / 10;

export function sentenceInfo(s: string): SentenceInfo {
  const w = words(s);
  const syl = w.reduce((a, x) => a + syllables(x), 0);
  const n = Math.max(1, w.length);
  const grade = round1(0.39 * n + 11.8 * (syl / n) - 15.59);
  // Same thresholds editors use: 14+ words and grade 10+ is hard, grade 14+ very hard.
  const level = w.length >= 14 && grade >= 14 ? "very-hard" : w.length >= 14 && grade >= 10 ? "hard" : "ok";
  const adverbs = w.filter((x) => /^[a-z]{3,}ly$/i.test(x) && !NOT_ADVERB.has(x.toLowerCase()));
  const complex = w.filter((x, i) => isComplex(x) && !(i > 0 && /^\p{Lu}/u.test(x)));
  return { text: s, words: w.length, grade, level, passive: PASSIVE.test(s), adverbs, complex };
}

export function analyse(text: string, wpmRead = 238, wpmSpeak = 140): Readability {
  const w = words(text);
  const sentenceList = splitSentences(text).map(sentenceInfo);
  const sentences = Math.max(sentenceList.length, w.length ? 1 : 0);
  const syl = w.reduce((a, x) => a + syllables(x), 0);
  const letters = w.reduce((a, x) => a + (x.match(/[\p{L}\p{N}]/gu)?.length ?? 0), 0);
  const complexWords = sentenceList.reduce((a, s) => a + s.complex.length, 0);
  const polysyllables = w.filter((x) => syllables(x) >= 3).length;
  let scores: Scores | null = null;
  if (w.length >= 10 && sentences > 0) {
    const wps = w.length / sentences;
    const spw = syl / w.length;
    const fleschKincaid = 0.39 * wps + 11.8 * spw - 15.59;
    const gunningFog = 0.4 * (wps + 100 * (complexWords / w.length));
    const smog = 1.043 * Math.sqrt(polysyllables * (30 / sentences)) + 3.1291;
    const colemanLiau = 0.0588 * ((letters / w.length) * 100) - 0.296 * ((sentences / w.length) * 100) - 15.8;
    const ari = 4.71 * (letters / w.length) + 0.5 * wps - 21.43;
    scores = {
      fleschEase: round1(206.835 - 1.015 * wps - 84.6 * spw),
      fleschKincaid: round1(fleschKincaid),
      gunningFog: round1(gunningFog),
      smog: round1(smog),
      colemanLiau: round1(colemanLiau),
      ari: round1(ari),
      averageGrade: round1((fleschKincaid + gunningFog + smog + colemanLiau + ari) / 5),
    };
  }
  return {
    words: w.length,
    sentences: sentenceList.length,
    syllables: syl,
    letters,
    complexWords,
    polysyllables,
    paragraphs: text.split(/\n\s*\n/).filter((p) => p.trim()).length,
    scores,
    sentenceList,
    hardSentences: sentenceList.filter((s) => s.level === "hard").length,
    veryHardSentences: sentenceList.filter((s) => s.level === "very-hard").length,
    passiveSentences: sentenceList.filter((s) => s.passive).length,
    adverbs: sentenceList.reduce((a, s) => a + s.adverbs.length, 0),
    readingMinutes: w.length / wpmRead,
    speakingMinutes: w.length / wpmSpeak,
  };
}

/** Plain-language reading level for a US grade. */
export function gradeLabel(grade: number): string {
  if (grade < 1) return "Kindergarten";
  if (grade <= 5) return `Grade ${Math.round(grade)}: very easy`;
  if (grade <= 8) return `Grade ${Math.round(grade)}: plain English`;
  if (grade <= 12) return `Grade ${Math.round(grade)}: high school`;
  if (grade <= 16) return "College level";
  return "Graduate / academic";
}

export function easeLabel(score: number): string {
  if (score >= 90) return "Very easy";
  if (score >= 80) return "Easy";
  if (score >= 70) return "Fairly easy";
  if (score >= 60) return "Plain English";
  if (score >= 50) return "Fairly difficult";
  if (score >= 30) return "Difficult";
  return "Very difficult";
}
