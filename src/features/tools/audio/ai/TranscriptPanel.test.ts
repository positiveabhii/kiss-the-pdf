import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TranscriptPanel, type TranscriptPanelProps } from "./TranscriptPanel";
import { importTranscript } from "./transcript";

const props = (over: Partial<TranscriptPanelProps> = {}): TranscriptPanelProps => ({
  duration: 120,
  currentTime: 0,
  getAudio16k: async () => new Float32Array(0),
  transcript: null,
  onTranscriptChange: () => {},
  onCut: () => {},
  onAddMarkers: () => {},
  onSeek: () => {},
  fileBaseName: "interview",
  ...over,
});

const html = (p: TranscriptPanelProps) => renderToString(createElement(TranscriptPanel, p));

describe("TranscriptPanel (server render smoke test)", () => {
  it("renders without a key: explains how to connect, offers import and the AI button", () => {
    const out = html(props());
    expect(out).toContain("Transcript");
    expect(out).toContain("Open AI settings");
    expect(out).toContain("Import");
    expect(out).toContain("Transcript AI");
  });

  it("renders clickable words, editing tools and downloads for a timed transcript", () => {
    const t = importTranscript("1\n00:00:01,000 --> 00:00:02,000\nHello um world\n", "a.srt");
    const out = html(props({ transcript: t, currentTime: 1.2 }));
    expect(out).toContain('data-i="2"');
    expect(out).toContain("Remove fillers &amp; pauses");
    expect(out).toContain("SRT");
    expect(out).toContain("Word times here are estimates");
  });

  it("hides editing in compact mode and for plain text", () => {
    const t = importTranscript("Hello world", "a.txt");
    expect(html(props({ transcript: t }))).not.toContain("Remove fillers");
    expect(html(props({ transcript: t }))).toContain("Plain text has no timings");
    const srt = importTranscript("1\n00:00:01,000 --> 00:00:02,000\nHello\n", "a.srt");
    expect(html(props({ transcript: srt, compact: true }))).not.toContain("Remove fillers");
  });
});
