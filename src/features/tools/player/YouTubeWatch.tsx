"use client";

/**
 * Focused watching for a YouTube link. YouTube's own player sits in an iframe
 * (privacy-enhanced domain, loaded only after the person agrees) and is never
 * covered; our controls live below it and talk to it with postMessage (see
 * youtube.ts). What a site may not do to YouTube's player (process its sound,
 * change its picture, block its ads) isn't offered here.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Clock,
  ExternalLink,
  FileDown,
  ListPlus,
  Maximize,
  Minimize,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  RotateCw,
  SkipForward,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { isEditableTarget } from "@/features/tools/core/keyboard";
import { downloadFile, Workbench } from "@/features/tools/kit/ui";
import { formatTime } from "./logic";
import { DarkPills, MenuLabel, PBtn, PMenu } from "./parts";
import {
  YT_EMBED_ORIGIN,
  YT_STATE,
  embedUrl,
  loadNotes,
  loadResume,
  nearestRate,
  notesMarkdown,
  parseYouTube,
  readYtMessage,
  saveNotes,
  saveResume,
  ytCommand,
  ytErrorText,
  ytListening,
  type YouTubeRef,
  type YtInfo,
  type YtNote,
} from "./youtube";

const CONSENT_KEY = "kp-yt-consent";
const SKIPS = [5, 10, 15, 30] as const;
const SLEEP = [0, 15, 30, 60, -1] as const;

export function YouTubeLinkForm({ onOpen, compact }: { onOpen: (r: YouTubeRef) => void; compact?: boolean }) {
  const [value, setValue] = useState("");
  const [bad, setBad] = useState(false);
  const submit = () => {
    const r = parseYouTube(value);
    if (!r) return setBad(true);
    setBad(false);
    setValue("");
    onOpen(r);
  };
  return (
    <form
      className={cn("flex flex-col gap-2", !compact && "mx-auto w-full max-w-xl")}
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      {!compact && <label htmlFor="yt-link" className="text-center text-sm font-bold text-ink">Or watch a YouTube video in focus mode</label>}
      <div className="flex gap-2">
        <input
          id={compact ? undefined : "yt-link"}
          aria-label="YouTube link"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setBad(false);
          }}
          placeholder="Paste a YouTube link, e.g. youtube.com/watch?v=…"
          inputMode="url"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet"
        />
        <button type="submit" className="kp-btn-primary shrink-0 !px-4 !py-2 text-sm">
          {compact ? <Plus size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          {compact ? "Add" : "Watch"}
        </button>
      </div>
      {bad && <p className="text-sm font-semibold text-red-700">That doesn&apos;t look like a YouTube video link. Copy the link from the address bar or the Share button.</p>}
    </form>
  );
}

function Consent({ onAccept, onCancel }: { onAccept: (remember: boolean) => void; onCancel: () => void }) {
  const [remember, setRemember] = useState(false);
  return (
    <div className="kp-card mx-auto max-w-xl space-y-3 p-5">
      <h3 className="font-display text-lg font-extrabold text-ink">Load YouTube&apos;s player?</h3>
      <p className="text-sm leading-relaxed text-ink-soft">
        YouTube videos play in YouTube&apos;s own player, loaded from <strong className="text-ink">youtube-nocookie.com</strong> (its privacy-enhanced mode). YouTube then
        receives your IP address and what you watch, may show ads, and its own privacy policy applies. Nothing else on this page is shared with YouTube. Local videos never
        involve YouTube.
      </p>
      <label className="flex items-center gap-2 text-sm text-ink">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-violet" />
        Don&apos;t ask again on this device
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="kp-btn-primary" onClick={() => onAccept(remember)}>
          <Play size={15} aria-hidden="true" /> Load and play
        </button>
        <button type="button" className="kp-btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function YouTubeWatch({ initial, onClose }: { initial: YouTubeRef; onClose: () => void }) {
  const [consented, setConsented] = useState(() => typeof window !== "undefined" && localStorage.getItem(CONSENT_KEY) === "1");
  const [queue, setQueue] = useState<YouTubeRef[]>([initial]);
  const [index, setIndex] = useState(0);
  const current = queue[index];

  const frame = useRef<HTMLIFrameElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [connected, setConnected] = useState(false);
  const [info, setInfo] = useState<YtInfo>({});
  const [state, setState] = useState<number>(YT_STATE.unstarted);
  const [error, setError] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const [title, setTitle] = useState("");
  // currentTime arrives a few times a second; interpolate between updates for a smooth clock.
  const clock = useRef({ t: 0, at: 0, rate: 1, playing: false });
  const [now, setNow] = useState(0);

  const [skip, setSkip] = useState<(typeof SKIPS)[number]>(10);
  const [loop, setLoop] = useState<{ a: number | null; b: number | null }>({ a: null, b: null });
  const [sleep, setSleep] = useState<{ mode: (typeof SLEEP)[number]; until: number }>({ mode: 0, until: 0 });
  const [menu, setMenu] = useState<"speed" | "more" | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState<YtNote[]>(() => (typeof window === "undefined" ? [] : loadNotes(initial.id)));
  const [draft, setDraft] = useState("");
  const [focus, setFocus] = useState(false);
  const [resume, setResume] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const send = useCallback((func: string, args: unknown[] = []) => {
    frame.current?.contentWindow?.postMessage(ytCommand(func, args), YT_EMBED_ORIGIN);
  }, []);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 1600);
  }, []);

  const time = useCallback(() => {
    const c = clock.current;
    return c.playing ? c.t + ((performance.now() - c.at) / 1000) * c.rate : c.t;
  }, []);

  // Values the message handler needs without re-subscribing.
  const live = useRef({ index, len: queue.length, id: current.id, start: current.start, sleep: sleep.mode as number });
  useEffect(() => {
    live.current = { index, len: queue.length, id: current.id, start: current.start, sleep: sleep.mode };
  }, [index, queue.length, current, sleep.mode]);
  const resumeChecked = useRef<string | null>(null);

  const queueRef = useRef(queue);
  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  /** Switch to another video in the queue and reset everything that belongs to one video. */
  const goTo = useCallback((i: number, list?: YouTubeRef[]) => {
    const target = (list ?? queueRef.current)[i];
    if (!target) return;
    setIndex(i);
    setConnected(false);
    setInfo({});
    setError(null);
    setEnded(false);
    setTitle("");
    setResume(null);
    setLoop({ a: null, b: null });
    setNotes(loadNotes(target.id));
    clock.current = { t: target.start, at: performance.now(), rate: 1, playing: false };
  }, []);

  // Messages from the player.
  useEffect(() => {
    if (!consented || ended) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== YT_EMBED_ORIGIN || e.source !== frame.current?.contentWindow) return;
      const ev = readYtMessage(e.data);
      if (!ev) return;
      setConnected(true);
      if (ev.kind === "ready") {
        for (const name of ["onStateChange", "onError", "onPlaybackRateChange"]) send("addEventListener", [name]);
      } else if (ev.kind === "error") {
        setError(ytErrorText(ev.code));
      } else {
        const st = ev.kind === "state" ? ev.state : ev.info.playerState;
        if (ev.kind === "info") {
          setInfo((cur) => ({ ...cur, ...ev.info }));
          // Offer to resume once the duration is known (only when the link has no start time).
          const L = live.current;
          if (ev.info.duration && resumeChecked.current !== L.id) {
            resumeChecked.current = L.id;
            if (L.start === 0) setResume(loadResume(L.id, ev.info.duration));
          }
          if (ev.info.videoData?.title) setTitle(ev.info.videoData.title);
          if (typeof ev.info.currentTime === "number") clock.current = { ...clock.current, t: ev.info.currentTime, at: performance.now() };
          if (typeof ev.info.playbackRate === "number") clock.current.rate = ev.info.playbackRate;
        }
        if (typeof st === "number") {
          setState(st);
          clock.current = { ...clock.current, t: time(), at: performance.now(), playing: st === YT_STATE.playing };
          if (st === YT_STATE.ended) {
            // Our own end card replaces the player (no suggested videos), or the next link plays.
            const L = live.current;
            saveResume(L.id, 0);
            if (L.sleep === -1) {
              setSleep({ mode: 0, until: 0 });
              setEnded(true);
            } else if (L.index < L.len - 1) goTo(L.index + 1);
            else setEnded(true);
          }
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [consented, ended, send, time, goTo]);

  // Handshake: keep saying "listening" until the player answers.
  const onFrameLoad = useCallback(() => {
    let tries = 0;
    const id = window.setInterval(() => {
      if (tries++ > 60 || !frame.current) return window.clearInterval(id);
      frame.current.contentWindow?.postMessage(ytListening(), YT_EMBED_ORIGIN);
    }, 250);
    const stop = () => window.clearInterval(id);
    window.setTimeout(stop, 16_000);
    frameStop.current = stop;
  }, []);
  const frameStop = useRef<() => void>(() => undefined);
  useEffect(() => {
    if (connected) frameStop.current();
  }, [connected]);
  useEffect(() => () => frameStop.current(), []);

  // Clock tick, A–B loop, resume saving, sleep timer.
  const duration = info.duration ?? 0;
  useEffect(() => {
    if (!connected || ended) return;
    let lastSave = 0;
    const id = window.setInterval(() => {
      const t = time();
      setNow(t);
      if (loop.a !== null && loop.b !== null && t >= loop.b) send("seekTo", [loop.a, true]);
      if (performance.now() - lastSave > 5000 && clock.current.playing) {
        lastSave = performance.now();
        saveResume(current.id, t);
      }
      if (sleep.mode > 0 && Date.now() >= sleep.until) {
        send("pauseVideo");
        setSleep({ mode: 0, until: 0 });
        flash("Sleep timer: paused");
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [connected, ended, loop, sleep, current.id, send, time, flash]);


  const playing = state === YT_STATE.playing || state === YT_STATE.buffering;
  const toggle = useCallback(() => send(playing ? "pauseVideo" : "playVideo"), [playing, send]);
  const seek = useCallback(
    (t: number) => {
      const to = Math.max(0, duration ? Math.min(duration - 0.5, t) : t);
      send("seekTo", [to, true]);
      clock.current = { ...clock.current, t: to, at: performance.now() };
      setNow(to);
    },
    [duration, send]
  );
  const jump = useCallback(
    (d: number) => {
      seek(time() + d);
      flash(`${d > 0 ? "+" : "−"}${Math.abs(d)} s`);
    },
    [seek, time, flash]
  );
  const rates = info.availablePlaybackRates;
  const setRate = useCallback(
    (want: number) => {
      const r = nearestRate(want, rates);
      send("setPlaybackRate", [r]);
      flash(`${r}×`);
    },
    [rates, send, flash]
  );
  const rate = info.playbackRate ?? 1;

  const toggleFocus = useCallback(async () => {
    const el = root.current;
    if (!el) return;
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
    else if (el.requestFullscreen) await el.requestFullscreen().catch(() => setFocus((f) => !f));
    else setFocus((f) => !f);
  }, []);
  useEffect(() => {
    const on = () => setFocus(document.fullscreenElement === root.current);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  const markLoop = useCallback(() => {
    const t = time();
    setLoop((l) => (l.a === null ? { a: t, b: null } : l.b === null ? (t > l.a ? { a: l.a, b: t } : { a: t, b: null }) : { a: null, b: null }));
  }, [time]);

  const addNote = useCallback(() => {
    const text = draft.trim();
    if (!text) return;
    const next = [...notes, { t: Math.floor(time()), text }].sort((a, b) => a.t - b.t);
    setNotes(next);
    saveNotes(current.id, next);
    setDraft("");
  }, [draft, notes, time, current.id]);
  const removeNote = (i: number) => {
    const next = notes.filter((_, j) => j !== i);
    setNotes(next);
    saveNotes(current.id, next);
  };

  // Keyboard, while focus is on our page (inside YouTube's frame, YouTube's own keys apply).
  useEffect(() => {
    if (!consented) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isEditableTarget(e.target)) return;
      const k = e.key;
      const map: Record<string, () => void> = {
        " ": toggle,
        k: toggle,
        K: toggle,
        j: () => jump(-skip),
        l: () => jump(skip),
        ArrowLeft: () => jump(-5),
        ArrowRight: () => jump(5),
        f: () => void toggleFocus(),
        F: () => void toggleFocus(),
        n: () => setNotesOpen(true),
        N: () => setNotesOpen(true),
        a: markLoop,
        A: markLoop,
        "<": () => setRate(rate - 0.25),
        ">": () => setRate(rate + 0.25),
      };
      let fn = map[k];
      if (!fn && /^[0-9]$/.test(k) && duration) fn = () => seek((Number(k) / 10) * duration);
      if (!fn) return;
      e.preventDefault();
      fn();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [consented, toggle, jump, skip, toggleFocus, markLoop, setRate, rate, seek, duration]);

  if (!consented) {
    return (
      <Workbench>
        <Consent
          onAccept={(remember) => {
            if (remember) localStorage.setItem(CONSENT_KEY, "1");
            setConsented(true);
          }}
          onCancel={onClose}
        />
      </Workbench>
    );
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "https://www.kissthepdf.space";
  const pct = duration ? Math.min(100, (now / duration) * 100) : 0;
  const watchUrl = `https://www.youtube.com/watch?v=${current.id}${now > 5 ? `&t=${Math.floor(now)}s` : ""}`;

  return (
    <Workbench>
      <div
        ref={root}
        className={cn(
          "flex flex-col gap-3",
          focus && "fixed inset-0 z-[100] justify-center bg-black p-2 sm:p-4"
        )}
      >
        <div className={cn("flex gap-3", notesOpen ? "flex-col lg:flex-row" : "flex-col")}>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="relative overflow-hidden rounded-2xl border-2 border-ink bg-black shadow-chunky">
              <div className={cn("relative w-full", focus ? "aspect-video max-h-[calc(100dvh-120px)]" : "aspect-video")}>
                {!ended ? (
                  <iframe
                    key={current.id}
                    ref={frame}
                    src={embedUrl(current, origin)}
                    title={title || "YouTube video player"}
                    onLoad={onFrameLoad}
                    className="absolute inset-0 h-full w-full"
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-neutral-900 p-6 text-center text-white">
                    <p className="font-display text-2xl font-extrabold">Finished</p>
                    <p className="max-w-sm text-sm text-white/75">No suggestions, no autoplay into something else. Replay, add another link, or take a break.</p>
                    <div className="flex flex-wrap justify-center gap-2">
                      <button type="button" className="kp-btn-butter" onClick={() => {
                          const q = queue.map((r, i) => (i === index ? { ...r, start: 0 } : r));
                          setQueue(q);
                          goTo(index, q);
                        }}>
                        <Repeat size={15} aria-hidden="true" /> Watch again
                      </button>
                      <button type="button" className="kp-btn-secondary" onClick={onClose}>
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Our controls: below YouTube's player, never over it. */}
            <div className="relative rounded-2xl border-2 border-ink bg-neutral-900 px-2 py-2 text-white shadow-chunky">
              <div
                className="group relative mx-1 mb-1.5 h-2 cursor-pointer rounded-full bg-white/20"
                role="slider"
                tabIndex={0}
                aria-label="Seek"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(now)}
                aria-valuetext={`${formatTime(now)} of ${formatTime(duration)}`}
                onPointerDown={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  if (duration) seek(((e.clientX - r.left) / r.width) * duration);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                    e.preventDefault();
                    e.stopPropagation();
                    jump(e.key === "ArrowLeft" ? -5 : 5);
                  }
                }}
              >
                {loop.a !== null && duration > 0 && (
                  <span
                    className="absolute inset-y-0 rounded-full bg-butter/40"
                    style={{ left: `${(loop.a / duration) * 100}%`, width: `${(((loop.b ?? now) - loop.a) / duration) * 100}%` }}
                  />
                )}
                {notes.map((n) => (
                  <span key={`${n.t}-${n.text}`} className="absolute top-1/2 h-3 w-0.5 -translate-y-1/2 bg-mint" style={{ left: `${duration ? (n.t / duration) * 100 : 0}%` }} />
                ))}
                <span className="absolute inset-y-0 left-0 rounded-full bg-[#ff4e45]" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex flex-wrap items-center gap-0.5 sm:gap-1">
                <PBtn label={playing ? "Pause (K)" : "Play (K)"} onClick={toggle} disabled={!connected}>
                  {playing ? <Pause size={18} /> : <Play size={18} />}
                </PBtn>
                <PBtn label={`Back ${skip} seconds (J)`} onClick={() => jump(-skip)} disabled={!connected}>
                  <RotateCcw size={17} />
                </PBtn>
                <PBtn label={`Forward ${skip} seconds (L)`} onClick={() => jump(skip)} disabled={!connected}>
                  <RotateCw size={17} />
                </PBtn>
                <span className="px-1.5 font-mono text-[12px] tabular-nums text-white/85">
                  {formatTime(now)} / {duration ? formatTime(duration) : "--:--"}
                </span>
                <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
                  <div className="relative">
                    <button
                      type="button"
                      data-menu-toggle
                      onClick={() => setMenu((m) => (m === "speed" ? null : "speed"))}
                      className="h-8 rounded-full px-2 font-mono text-[12px] font-bold hover:bg-white/15 sm:h-9"
                      aria-label="Speed"
                    >
                      {rate}×
                    </button>
                    <PMenu open={menu === "speed"} onClose={() => setMenu(null)} label="Speed">
                      <MenuLabel>Speed (set by YouTube)</MenuLabel>
                      <DarkPills
                        value={rate}
                        label="Speed"
                        options={(rates?.length ? rates : [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]).map((r) => ({ value: r, label: `${r}×` }))}
                        onChange={(r) => setRate(r)}
                      />
                      <p className="mt-2 text-[12px] text-white/60">YouTube&apos;s player allows up to 2×. Local files go to 16×.</p>
                    </PMenu>
                  </div>
                  <PBtn label="A–B loop (A)" onClick={markLoop} active={loop.a !== null} disabled={!connected}>
                    <Repeat size={17} />
                  </PBtn>
                  <PBtn label="Notes (N)" onClick={() => setNotesOpen((o) => !o)} active={notesOpen}>
                    <StickyNote size={17} />
                  </PBtn>
                  <div className="relative">
                    <PBtn label="More" data-menu-toggle onClick={() => setMenu((m) => (m === "more" ? null : "more"))} active={menu === "more"}>
                      <Clock size={17} />
                    </PBtn>
                    <PMenu open={menu === "more"} onClose={() => setMenu(null)} label="Skip and sleep timer">
                      <MenuLabel>Skip by</MenuLabel>
                      <DarkPills value={skip} label="Skip by" options={SKIPS.map((s) => ({ value: s, label: `${s} s` }))} onChange={setSkip} />
                      <MenuLabel>Sleep timer</MenuLabel>
                      <DarkPills
                        value={sleep.mode}
                        label="Sleep timer"
                        options={SLEEP.map((m) => ({ value: m, label: m === 0 ? "Off" : m === -1 ? "End of video" : `${m} min` }))}
                        onChange={(m) => setSleep({ mode: m, until: m > 0 ? Date.now() + m * 60_000 : 0 })}
                      />
                    </PMenu>
                  </div>
                  <PBtn label={focus ? "Exit focus mode (F)" : "Focus mode (F)"} onClick={() => void toggleFocus()}>
                    {focus ? <Minimize size={17} /> : <Maximize size={17} />}
                  </PBtn>
                </div>
              </div>
              {toast && (
                <span role="status" className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 rounded-full bg-black/80 px-3 py-1 text-sm font-bold text-white">
                  {toast}
                </span>
              )}
            </div>
          </div>

          {notesOpen && (
            <aside className="kp-card flex max-h-[70vh] w-full flex-col gap-2 p-3 lg:w-[320px]" aria-label="Notes">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-extrabold text-ink">Notes</h3>
                <button type="button" className="rounded-full p-1 text-ink hover:bg-ink/10" aria-label="Close notes" onClick={() => setNotesOpen(false)}>
                  <X size={16} />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addNote();
                }}
                className="space-y-2"
              >
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      addNote();
                    }
                  }}
                  rows={2}
                  aria-label="New note"
                  placeholder={`Note at ${formatTime(now)}…`}
                  className="w-full resize-none rounded-xl border-2 border-ink bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
                />
                <button type="submit" className="kp-btn-primary w-full justify-center !py-1.5 text-sm" disabled={!draft.trim()}>
                  <Plus size={14} aria-hidden="true" /> Add at {formatTime(now)}
                </button>
              </form>
              <ul className="kp-scroll -mx-1 flex-1 space-y-1 overflow-y-auto px-1">
                {notes.length === 0 && <li className="text-sm text-ink-muted">Notes are saved on this device, with the moment you wrote them. Click a time to jump back.</li>}
                {notes.map((n, i) => (
                  <li key={`${n.t}-${i}`} className="group flex items-start gap-2 rounded-lg p-1.5 hover:bg-ink/5">
                    <button type="button" className="font-mono text-[12px] font-bold text-violet underline-offset-2 hover:underline" onClick={() => seek(n.t)}>
                      {formatTime(n.t)}
                    </button>
                    <span className="min-w-0 flex-1 whitespace-pre-wrap break-words text-sm text-ink">{n.text}</span>
                    <button type="button" aria-label="Delete note" className="text-ink-muted opacity-60 hover:text-red-700 group-hover:opacity-100" onClick={() => removeNote(i)}>
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
              {notes.length > 0 && (
                <button
                  type="button"
                  className="kp-btn-secondary justify-center !py-1.5 text-sm"
                  onClick={() => downloadFile(notesMarkdown(title, current.id, notes), `${(title || current.id).replace(/[\\/:*?"<>|]+/g, "-").slice(0, 80)}-notes.md`, "text/markdown;charset=utf-8")}
                >
                  <FileDown size={14} aria-hidden="true" /> Download notes (.md)
                </button>
              )}
            </aside>
          )}
        </div>

        {!focus && (
          <div className="space-y-3">
            {error && <p className="rounded-xl border-2 border-ink bg-coral-soft p-3 text-sm font-semibold text-ink">{error}</p>}
            {resume !== null && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-ink bg-butter-soft p-2.5 text-sm text-ink">
                You stopped at {formatTime(resume)} last time.
                <button type="button" className="font-bold underline" onClick={() => { seek(resume); setResume(null); }}>
                  Continue
                </button>
                <button type="button" className="text-ink-muted underline" onClick={() => setResume(null)}>
                  Start over
                </button>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="min-w-0 flex-1 truncate font-bold text-ink">{title || "YouTube video"}</span>
              <a href={watchUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-ink-soft underline-offset-2 hover:underline">
                Open on YouTube <ExternalLink size={13} aria-hidden="true" />
              </a>
              <button type="button" className="inline-flex items-center gap-1 font-semibold text-ink-soft hover:underline" onClick={onClose}>
                <X size={14} aria-hidden="true" /> Close
              </button>
            </div>
            <div className="kp-card space-y-2 p-3">
              <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                <ListPlus size={15} aria-hidden="true" /> Up next {queue.length > 1 && <span className="font-normal text-ink-muted">({index + 1} of {queue.length})</span>}
              </p>
              {queue.length > 1 && (
                <ol className="space-y-1">
                  {queue.map((r, i) => (
                    <li key={`${r.id}-${i}`} className={cn("flex items-center gap-2 text-sm", i === index ? "font-bold text-ink" : "text-ink-soft")}>
                      <span className="font-mono text-[12px]">{i + 1}.</span>
                      <button type="button" className="min-w-0 flex-1 truncate text-left hover:underline" onClick={() => goTo(i)}>
                        {i === index && title ? title : `youtu.be/${r.id}`}
                      </button>
                      {i > index && (
                        <button type="button" aria-label="Remove from queue" className="text-ink-muted hover:text-red-700" onClick={() => setQueue((q) => q.filter((_, j) => j !== i))}>
                          <X size={14} />
                        </button>
                      )}
                    </li>
                  ))}
                </ol>
              )}
              <YouTubeLinkForm compact onOpen={(r) => setQueue((q) => [...q, r])} />
              {index < queue.length - 1 && (
                <button type="button" className="inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:underline" onClick={() => goTo(index + 1)}>
                  <SkipForward size={14} aria-hidden="true" /> Play next now
                </button>
              )}
            </div>
            <p className="text-[12.5px] leading-relaxed text-ink-muted">
              Plays in YouTube&apos;s own player (youtube-nocookie.com). Shortcuts work when the page has focus: K play, J/L skip, ←/→ 5 s, &lt; &gt; speed, A loop, N note, F
              focus mode. Sound effects, 16× speed, screenshots and AI captions are for videos on your device: YouTube&apos;s player can&apos;t be changed by other sites.
            </p>
          </div>
        )}
      </div>
    </Workbench>
  );
}
