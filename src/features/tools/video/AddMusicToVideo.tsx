"use client";

import { useEffect, useRef, useState } from "react";
import { Music } from "lucide-react";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Notice, PrimaryButton } from "@/features/tools/core/ui";
import { Workbench } from "@/features/tools/kit/ui";
import type { Container, Quality } from "./engine/plan";
import { DEFAULT_MUSIC, musicProject, type MusicOptions } from "./engine/quick";
import { clamp } from "./engine/time";
import { AUDIO_ACCEPT } from "./media/probe";
import { JobView, Pills, SectionLabel, Slider, useJob, useObjectUrl } from "./ui/common";
import { SoundPicker } from "./ui/SoundPicker";
import { renderProject } from "./ui/tools/run";
import { EditorLink, FilePreview, LimitsNote, OutputPicker, SourceCard, ToolColumns, useProbedFile, VideoSource } from "./ui/tools/shell";

const pct = (v: number) => `${Math.round(v * 100)}%`;

export default function AddMusicToVideo() {
  const src = useProbedFile();
  const music = useProbedFile();
  const [musicFrom, setMusicFrom] = useState<"library" | "file">("library");
  const [picked, setPicked] = useState<string | null>(null);
  const [o, setO] = useState<MusicOptions>(DEFAULT_MUSIC);
  const [container, setContainer] = useState<Container>("mp4");
  const [quality, setQuality] = useState<Quality>("high");
  const job = useJob();
  const video = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const musicUrl = useObjectUrl(music.probed?.file);
  const v = src.probed;
  const m = music.probed;
  const set = (patch: Partial<MusicOptions>) => {
    setO((x) => ({ ...x, ...patch }));
    job.reset();
  };

  // Preview: the music element follows the video's clock (an approximation of the mix; the export is exact).
  useEffect(() => {
    const vid = video.current;
    const aud = audio.current;
    if (!vid || !aud || !m) return;
    const sync = () => {
      const rel = vid.currentTime - o.at;
      const len = m.asset.duration - o.musicIn;
      const inside = rel >= 0 && (o.loop || rel < len);
      vid.volume = clamp(o.originalVolume, 0, 1);
      vid.muted = o.originalVolume <= 0;
      aud.volume = clamp(o.musicVolume, 0, 1);
      if (!inside || vid.paused) {
        if (!aud.paused) aud.pause();
        return;
      }
      const want = o.musicIn + (o.loop ? rel % Math.max(0.1, len) : rel);
      if (Math.abs(aud.currentTime - want) > 0.25) aud.currentTime = want;
      if (aud.paused) void aud.play().catch(() => undefined);
    };
    const id = window.setInterval(sync, 200);
    vid.addEventListener("play", sync);
    vid.addEventListener("pause", sync);
    vid.addEventListener("seeked", sync);
    return () => {
      window.clearInterval(id);
      vid.removeEventListener("play", sync);
      vid.removeEventListener("pause", sync);
      vid.removeEventListener("seeked", sync);
      aud.pause();
    };
  }, [m, o, v]);

  const run = () => {
    if (!v || !m) return;
    void job.run(async (signal, progress) => {
      const p = musicProject(v.asset, m.asset, o);
      p.name = v.asset.name.replace(/\.[^.]+$/, "");
      return renderProject(
        p,
        new Map([
          [v.asset.id, v.file],
          [m.asset.id, m.file],
        ]),
        { container, quality, withSound: true, suffix: "music", before: v.asset.size },
        progress,
        signal
      );
    });
  };

  return (
    <Workbench>
      <ToolColumns
        main={
          <>
            <VideoSource src={src} />
            {v && <FilePreview file={v.file} videoRef={video} />}
            {musicUrl && <audio ref={audio} src={musicUrl} preload="auto" className="hidden" />}
            {v && <p className="text-[11px] text-ink-muted">Press play to hear the video with the music. The preview is approximate; the saved file is mixed exactly.</p>}
          </>
        }
        side={
          v ? (
            <>
              <div className="space-y-3 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm">
                <SectionLabel>Music</SectionLabel>
                {m ? (
                  <SourceCard
                    probed={m}
                    compact
                    onChange={() => {
                      music.clear();
                      setPicked(null);
                    }}
                  />
                ) : (
                  <>
                    <Pills
                      label="Music from"
                      value={musicFrom}
                      onChange={setMusicFrom}
                      options={[
                        { value: "library", label: "Free music library" },
                        { value: "file", label: "My own file" },
                      ]}
                    />
                    {musicFrom === "file" ? (
                      <>
                        <FileDropZone compact accept={AUDIO_ACCEPT} title="Choose a song or sound" formatsLabel="MP3, WAV, M4A, OGG, FLAC" onFiles={(f) => f[0] && void music.open(f[0])} onRejected={() => undefined} />
                        {music.error && <Notice tone="error">{music.error}</Notice>}
                      </>
                    ) : (
                      <SoundPicker
                        kinds={["music", "sfx"]}
                        picked={picked}
                        pickLabel={(s) => `Use ${s.name}`}
                        onPick={async (f, s) => {
                          setPicked(s.id);
                          await music.open(f);
                        }}
                      />
                    )}
                  </>
                )}
                {m && (
                  <>
                    <Slider label="Music volume" value={o.musicVolume} min={0} max={1.5} step={0.05} format={pct} onChange={(x) => set({ musicVolume: x })} />
                    <Slider label="Original sound" value={o.originalVolume} min={0} max={1.5} step={0.05} format={(x) => (x <= 0 ? "Off" : pct(x))} onChange={(x) => set({ originalVolume: x })} />
                    {!v.asset.hasAudio && <p className="text-[11px] text-ink-muted">This video has no sound of its own.</p>}
                    <Slider label="Music starts at" value={o.at} min={0} max={Math.max(0, v.asset.duration - 0.5)} step={0.1} format={(x) => `${x.toFixed(1)} s`} onChange={(x) => set({ at: x })} />
                    <Slider label="Skip into the music" value={o.musicIn} min={0} max={Math.max(0, m.asset.duration - 0.5)} step={0.1} format={(x) => `${x.toFixed(1)} s`} onChange={(x) => set({ musicIn: x })} />
                    <div className="grid grid-cols-2 gap-3">
                      <Slider label="Fade in" value={o.fadeIn} min={0} max={5} step={0.1} format={(x) => `${x.toFixed(1)} s`} onChange={(x) => set({ fadeIn: x })} />
                      <Slider label="Fade out" value={o.fadeOut} min={0} max={8} step={0.1} format={(x) => `${x.toFixed(1)} s`} onChange={(x) => set({ fadeOut: x })} />
                    </div>
                    <label className="flex items-center gap-2 text-xs font-semibold text-ink">
                      <input type="checkbox" checked={o.loop} onChange={(e) => set({ loop: e.target.checked })} className="accent-violet" /> Repeat the music to fill the video
                    </label>
                    <OutputPicker container={container} onContainer={setContainer} quality={quality} onQuality={setQuality} />
                    <PrimaryButton onClick={run} disabled={job.busy}>
                      <Music size={16} aria-hidden="true" /> Add music and save
                    </PrimaryButton>
                  </>
                )}
              </div>
              <JobView state={job.state} onCancel={job.cancel} onReset={job.reset} />
              <LimitsNote extra="The video is re-encoded with the new soundtrack. Only use music you have the right to use; the library's sounds are free for anything." />
              <EditorLink>Several songs or sound effects? Open the Video Editor</EditorLink>
            </>
          ) : (
            <LimitsNote />
          )
        }
      />
    </Workbench>
  );
}
