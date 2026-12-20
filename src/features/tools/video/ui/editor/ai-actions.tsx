"use client";

import type { ReactNode } from "react";
import { CopyButton } from "@/features/tools/kit/ui";
import type { CaptionCue, Project } from "../../engine/model";
import { addMarker } from "../../engine/model";
import { chapterLine, polishCaptions, suggestChapters, suggestMeta, type VideoMeta } from "../../ai/video-ai";
import type { Editor } from "./useEditor";

/** Titles, description and tags as a copyable block. */
export function metaView(r: VideoMeta): ReactNode {
  return (
    <div className="space-y-2 text-xs text-ink">
      <p className="font-bold">Titles</p>
      <ul className="list-disc space-y-0.5 pl-4">
        {r.titles.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p className="font-bold">Description</p>
      <p className="whitespace-pre-wrap">{r.description}</p>
      <p className="font-bold">Tags</p>
      <p>{r.tags.join(", ")}</p>
      <CopyButton text={`${r.titles[0]}\n\n${r.description}\n\n${r.tags.join(", ")}`} label="Copy all" />
    </div>
  );
}

/** AI actions on a list of captions held outside the editor (focused tools). */
export function captionAiActions(cues: () => CaptionCue[], setTexts: (lines: string[]) => void) {
  return [suggestMeta(cues, metaView), polishCaptions(cues, setTexts)];
}

/** The editor's AI actions: all work from the captions' text only (never the video). */
export function editorAiActions(ed: Editor) {
  return [
    suggestMeta(() => ed.latest().captions.cues, metaView),
    suggestChapters(
      () => ed.latest().captions.cues,
      () => ed.duration,
      (chapters) => ed.update((p) => chapters.reduce<Project>((acc, c) => addMarker(acc, c.time, c.title), { ...p, markers: [] })),
      (r) => (
        <div className="space-y-2">
          <pre className="whitespace-pre-wrap rounded-md bg-cream p-2 font-mono text-[11.5px] text-ink">{r.map(chapterLine).join("\n")}</pre>
          <CopyButton text={r.map(chapterLine).join("\n")} label="Copy for YouTube" />
        </div>
      )
    ),
    polishCaptions(() => ed.latest().captions.cues, (lines) => ed.update((p) => ({ ...p, captions: { ...p.captions, cues: p.captions.cues.map((c, i) => ({ ...c, text: lines[i] ?? c.text })) } }))),
  ];
}
