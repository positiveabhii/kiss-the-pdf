"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "@/i18n/link";
import {
  Camera,
  Captions,
  ChevronsLeft,
  ChevronsRight,
  Expand,
  Focus,
  Gauge,
  Keyboard,
  Lock,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RectangleHorizontal,
  Repeat,
  Repeat1,
  Settings,
  SkipBack,
  SkipForward,
  Timer,
  Unlock,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { Notice } from "@/features/tools/core/ui";
import { downloadFile, Workbench } from "@/features/tools/kit/ui";
import { isEditableTarget } from "@/features/tools/core/keyboard";
import { parseSubtitles } from "../video/engine/captions";
import { AudioGraph, DEFAULT_FX, needsGraph, type AudioFx } from "./audio-graph";
import {
  abWrap,
  clampSpeed,
  DOUBLE_TAP_MS,
  EMPTY_TAP,
  feedTap,
  formatTime,
  keyAction,
  loadResume,
  nextAb,
  resolutionLabel,
  resumeKey,
  saveResume,
  SHORTCUTS,
  SLEEP_CHOICES,
  SPEED_PRESETS,
  speedLabel,
  stepSpeed,
  tapZone,
  type AbLoop,
  type TapState,
} from "./logic";
import { AiPanel, CaptionsPanel, DEFAULT_PICTURE, PicturePanel, PlaylistPanel, SoundPanel, type CaptionStyle, type Item, type Picture, type Track } from "./panels";
import { CaptionOverlay, DarkPills, MenuLabel, PBtn, PMenu, Range, SeekBar, type Marker } from "./parts";
import YouTubeWatch, { YouTubeLinkForm } from "./YouTubeWatch";
import type { YouTubeRef } from "./youtube";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

const VIDEO_ACCEPT = "video/*,.mp4,.m4v,.mov,.webm,.mkv,.ogv,.3gp,.avi";
const SUB_RE = /\.(srt|vtt)$/i;
const PREFS_KEY = "kp:player:prefs";

interface Prefs {
  skip: number;
  volume: number;
  autoNext: boolean;
  preservePitch: boolean;
  captions: CaptionStyle;
  ambient: boolean;
}

const DEFAULT_PREFS: Prefs = {
  skip: 10,
  volume: 1,
  autoNext: true,
  preservePitch: true,
  captions: { size: 1, color: "#ffffff", bg: 0.6, bottom: 8 },
  ambient: true,
};

function loadPrefs(): Prefs {
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}") as Partial<Prefs>;
    return { ...DEFAULT_PREFS, ...raw, captions: { ...DEFAULT_PREFS.captions, ...(raw.captions ?? {}) } };
  } catch {
    return DEFAULT_PREFS;
  }
}

interface ItemMeta {
  tracks: Track[];
  active: string | null;
  second: string | null;
  offset: number;
  chapters: Marker[];
}

const EMPTY_META: ItemMeta = { tracks: [], active: null, second: null, offset: 0, chapters: [] };

type Tab = "playlist" | "captions" | "sound" | "picture" | "ai";
type Sleep = { kind: "at"; until: number } | { kind: "end" } | null;
type Menu = "speed" | "settings" | null;

const uid = () => Math.random().toString(36).slice(2, 10);
const baseName = (n: string) => n.replace(/\.[^.]+$/, "") || "video";
const isFirefox = () => typeof navigator !== "undefined" && /firefox/i.test(navigator.userAgent);

type FsDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };

export default function VideoPlayer() {
  const t = useT();
  const filterId = useId().replace(/:/g, "");
  const [yt, setYt] = useState<YouTubeRef | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [index, setIndex] = useState(0);
  const [meta, setMeta] = useState<Record<string, ItemMeta>>({});
  const [prefs, setPrefsState] = useState<Prefs>(DEFAULT_PREFS);
  const [fx, setFxState] = useState<AudioFx>(DEFAULT_FX);
  const [pic, setPic] = useState<Picture>(DEFAULT_PICTURE);
  const [speed, setSpeedState] = useState(1);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; action?: { label: string; run: () => void } } | null>(null);
  const [loopOne, setLoopOne] = useState(false);
  const [ab, setAb] = useState<AbLoop>({ a: null, b: null });
  const [captionsOn, setCaptionsOn] = useState(true);
  const [controls, setControls] = useState(true);
  const [menu, setMenu] = useState<Menu>(null);
  const [tab, setTab] = useState<Tab>("playlist");
  const [theater, setTheater] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [fillWindow, setFillWindow] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [locked, setLocked] = useState(false);
  const [unlockHold, setUnlockHold] = useState(false);
  const [help, setHelp] = useState(false);
  const [ripple, setRipple] = useState<{ side: "back" | "forward"; total: number; key: number } | null>(null);
  const [hold2x, setHold2x] = useState(false);
  const [gestureHud, setGestureHud] = useState<{ kind: "volume" | "brightness"; value: number } | null>(null);
  const [sleep, setSleep] = useState<Sleep>(null);
  const [fontPx, setFontPx] = useState(18);
  const [boxSize, setBoxSize] = useState({ w: 0, h: 0 });
  const [pipOk, setPipOk] = useState(false);

  const video = useRef<HTMLVideoElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const subInput = useRef<HTMLInputElement>(null);
  const graph = useRef<AudioGraph | null>(null);
  const thumbVideo = useRef<HTMLVideoElement>(null);
  const thumbCanvas = useRef<HTMLCanvasElement>(null);
  const ambientIn = useRef<HTMLCanvasElement>(null);
  const ambientOut = useRef<HTMLCanvasElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tap = useRef<TapState>(EMPTY_TAP);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unlockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointer = useRef<{ x: number; y: number; type: string; gesture: null | "volume" | "brightness"; start: number; moved: boolean } | null>(null);
  const holding = useRef(false);
  const scrubbing = useRef(false);
  const fps = useRef(30);
  const itemsRef = useRef<Item[]>([]);
  const lastSave = useRef(0);

  const item = items[index] ?? null;
  /** The <video> elements exist only once a file is open; effects that attach listeners re-run then. */
  const hasItems = items.length > 0;
  const m = (item && meta[item.id]) || EMPTY_META;
  const activeTrack = m.tracks.find((tr) => tr.id === m.active) ?? null;
  const secondTrack = m.tracks.find((tr) => tr.id === m.second) ?? null;
  const volume = prefs.volume;
  const full = fullscreen || fillWindow;

  // ---------------------------------------------------------------- prefs
  useEffect(() => {
    const p = loadPrefs();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from localStorage after mount (SSR has no storage)
    setPrefsState(p);
    setPic((x) => ({ ...x, ambient: p.ambient }));
    setPipOk(typeof document !== "undefined" && "pictureInPictureEnabled" in document && document.pictureInPictureEnabled);
  }, []);
  const setPrefs = useCallback((patch: Partial<Prefs>) => {
    setPrefsState((p) => {
      const next = { ...p, ...patch };
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        // storage blocked: settings just aren't remembered
      }
      return next;
    });
  }, []);

  const flash = useCallback((text: string, action?: { label: string; run: () => void }) => setToast({ text, action }), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.action ? 6000 : 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  // ---------------------------------------------------------------- files
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  useEffect(() => () => itemsRef.current.forEach((i) => URL.revokeObjectURL(i.url)), []);

  const addSubtitleFile = useCallback(async (f: File, target?: string) => {
    const cues = parseSubtitles(await f.text());
    const id = target ?? itemsRef.current[0]?.id;
    if (!cues.length) {
      flash(t("{name} has no captions this player can read. Use SRT or WebVTT.", { name: f.name }));
      return;
    }
    if (!id) return;
    const track: Track = { id: `sub-${uid()}`, label: baseName(f.name).slice(0, 40), cues };
    setMeta((all) => {
      const cur = all[id] ?? EMPTY_META;
      return { ...all, [id]: { ...cur, tracks: [...cur.tracks, track], active: cur.active ?? track.id } };
    });
    setCaptionsOn(true);
    flash(t("Captions loaded: {count} lines", { count: cues.length }));
  }, [flash, t]);

  const addFiles = useCallback(
    (files: File[]) => {
      const vids = files.filter((f) => !SUB_RE.test(f.name));
      const subs = files.filter((f) => SUB_RE.test(f.name));
      const added: Item[] = vids.map((f) => ({ id: uid(), file: f, url: URL.createObjectURL(f), name: f.name }));
      if (added.length) {
        if (!itemsRef.current.length) setIndex(0);
        setItems((cur) => [...cur, ...added]);
      }
      // Subtitles: attach to the video with the same base name, else the current one.
      const all = [...itemsRef.current, ...added];
      for (const s of subs) {
        const base = baseName(s.name).toLowerCase();
        const match = all.find((v) => base.startsWith(baseName(v.name).toLowerCase())) ?? all[index] ?? all[0];
        if (match) void addSubtitleFile(s, match.id);
      }
    },
    [addSubtitleFile, index]
  );

  const removeItem = (i: number) => {
    const it = items[i];
    URL.revokeObjectURL(it.url);
    const next = items.filter((_, j) => j !== i);
    setItems(next);
    if (i < index) setIndex(index - 1);
    else if (i === index) setIndex(Math.min(index, Math.max(0, next.length - 1)));
  };
  const moveItem = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
    if (index === i) setIndex(j);
    else if (index === j) setIndex(i);
  };

  // ---------------------------------------------------------------- playback
  const ensureGraph = useCallback(() => {
    const el = video.current;
    if (!el) return null;
    if (!graph.current) {
      try {
        graph.current = new AudioGraph(el);
      } catch {
        return null;
      }
    }
    graph.current.resume();
    return graph.current;
  }, []);

  const setFx = (next: AudioFx) => {
    setFxState(next);
    if (needsGraph(next) || graph.current) ensureGraph()?.apply(next);
  };

  const applySpeed = useCallback(
    (s: number) => {
      const el = video.current;
      const want = clampSpeed(s);
      if (el) {
        try {
          el.playbackRate = want;
        } catch {
          flash(t("This browser can't play at {speed}.", { speed: speedLabel(want) }));
          return;
        }
      }
      setSpeedState(want);
    },
    [flash, t]
  );

  const togglePlay = useCallback(() => {
    const el = video.current;
    if (!el || !el.src) return;
    graph.current?.resume();
    if (el.paused || el.ended) void el.play().catch(() => {});
    else el.pause();
  }, []);

  const seekTo = useCallback((to: number) => {
    const el = video.current;
    if (!el || !Number.isFinite(el.duration)) return;
    el.currentTime = Math.min(el.duration, Math.max(0, to));
    setTime(el.currentTime);
  }, []);
  const seekBy = useCallback((d: number) => seekTo((video.current?.currentTime ?? 0) + d), [seekTo]);

  const setVolume = useCallback(
    (vol: number) => {
      const x = Math.min(1, Math.max(0, vol));
      if (video.current) video.current.volume = x;
      setPrefs({ volume: x });
      if (x > 0 && video.current?.muted) {
        video.current.muted = false;
        setMuted(false);
      }
    },
    [setPrefs]
  );

  const toggleMute = useCallback(() => {
    const el = video.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  }, []);

  const frameStep = useCallback(
    (dir: 1 | -1) => {
      const el = video.current;
      if (!el) return;
      el.pause();
      seekTo(el.currentTime + dir / fps.current);
    },
    [seekTo]
  );

  const screenshot = useCallback(() => {
    const el = video.current;
    if (!el || !el.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = el.videoWidth;
    c.height = el.videoHeight;
    c.getContext("2d")!.drawImage(el, 0, 0);
    c.toBlob((b) => {
      if (!b) return;
      const stamp = formatTime(el.currentTime).replace(/:/g, "-");
      downloadFile(b, `${baseName(item?.name ?? "video")}-${stamp}.png`, "image/png");
      flash(t("Screenshot saved"));
    }, "image/png");
  }, [item, flash, t]);

  const goTo = useCallback(
    (i: number) => {
      if (i < 0 || i >= itemsRef.current.length) return;
      setIndex(i);
      setAb({ a: null, b: null });
    },
    []
  );

  // Load the current item into the (single, reused) <video> element.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    setError(null);
    setTime(0);
    setDuration(0);
    setSize({ w: 0, h: 0 });
    if (!item) {
      el.removeAttribute("src");
      el.load();
      return;
    }
    el.src = item.url;
    el.load();
    if (thumbVideo.current) thumbVideo.current.src = item.url;
    void el.play().catch(() => {});
  }, [item]);

  // Keep element properties in step with state.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    el.volume = volume;
    el.loop = loopOne;
    try {
      el.playbackRate = speed;
    } catch {
      // handled where the speed is set
    }
    (el as HTMLVideoElement & { preservesPitch?: boolean; webkitPreservesPitch?: boolean }).preservesPitch = prefs.preservePitch;
    (el as HTMLVideoElement & { webkitPreservesPitch?: boolean }).webkitPreservesPitch = prefs.preservePitch;
  }, [volume, loopOne, speed, prefs.preservePitch, item]);

  // Media element events.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    let raf = 0;
    let lastSet = 0;
    const tick = () => {
      const now = performance.now();
      if (now - lastSet > 90 && !scrubbing.current) {
        lastSet = now;
        setTime(el.currentTime);
      }
      if (!el.paused) raf = requestAnimationFrame(tick);
    };
    const onPlay = () => {
      setPaused(false);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(tick);
    };
    const onPause = () => {
      setPaused(true);
      setTime(el.currentTime);
      persist(true);
    };
    const onMeta = () => {
      setDuration(el.duration);
      setSize({ w: el.videoWidth, h: el.videoHeight });
      if (!el.videoWidth) setError(t("Only the sound can play: this browser can't decode this file's video codec (often HEVC/H.265 on Firefox or older Windows). Try another browser, or convert it with Video Converter."));
      const it = itemsRef.current.find((x) => x.url === el.src);
      if (it) {
        const at = loadResume(localStorage, resumeKey(it.name, it.file.size, el.duration), el.duration);
        if (at !== null) {
          el.currentTime = at;
          setToast({ text: t("Resumed at {time}", { time: formatTime(at) }), action: { label: t("Start over"), run: () => seekTo(0) } });
        }
      }
    };
    const onProgress = () => {
      const b = el.buffered;
      if (b.length) setBuffered(b.end(b.length - 1));
    };
    const onError = () => {
      const code = el.error?.code;
      setError(
        code === 4
          ? t("This browser can't play this file. The format or codec isn't supported here (common with MKV, AVI, HEVC/H.265 or AC-3 sound). Try Chrome, Edge or Safari, or convert it to MP4 with Video Converter.")
          : t("The video couldn't be read. The file may be damaged.")
      );
    };
    const persist = (force = false) => {
      const it = itemsRef.current.find((x) => x.url === el.src);
      if (!it || !Number.isFinite(el.duration)) return;
      const now = Date.now();
      if (!force && now - lastSave.current < 4000) return;
      lastSave.current = now;
      saveResume(localStorage, resumeKey(it.name, it.file.size, el.duration), el.currentTime, el.duration);
    };
    const onTime = () => {
      persist();
      if (scrubbing.current) return;
      setTime(el.currentTime);
    };
    const onSeeked = () => setTime(el.currentTime);
    const onRate = () => setSpeedState(el.playbackRate);
    const onHide = () => persist(true);
    window.addEventListener("pagehide", onHide);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("loadedmetadata", onMeta);
    el.addEventListener("progress", onProgress);
    el.addEventListener("error", onError);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("seeked", onSeeked);
    el.addEventListener("ratechange", onRate);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pagehide", onHide);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("loadedmetadata", onMeta);
      el.removeEventListener("progress", onProgress);
      el.removeEventListener("error", onError);
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("seeked", onSeeked);
      el.removeEventListener("ratechange", onRate);
    };
  }, [seekTo, hasItems, t]);

  // End of a video: A–B handled per frame, autoplay next, sleep "end".
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const onEnded = () => {
      if (sleep?.kind === "end") {
        setSleep(null);
        flash(t("Sleep timer: stopped at the end of the video"));
        return;
      }
      if (prefs.autoNext && index < itemsRef.current.length - 1) goTo(index + 1);
    };
    el.addEventListener("ended", onEnded);
    return () => el.removeEventListener("ended", onEnded);
  }, [prefs.autoNext, index, goTo, sleep, flash, hasItems, t]);

  // A–B loop.
  useEffect(() => {
    const jump = abWrap(ab, time);
    if (jump !== null && !scrubbing.current) seekTo(jump);
  }, [ab, time, seekTo]);

  // Frame rate estimate (for frame stepping) from requestVideoFrameCallback.
  useEffect(() => {
    const el = video.current as (HTMLVideoElement & { requestVideoFrameCallback?: (cb: (now: number, m: { mediaTime: number; presentedFrames: number }) => void) => number; cancelVideoFrameCallback?: (h: number) => void }) | null;
    if (!el?.requestVideoFrameCallback || !item) return;
    let last: { t: number; n: number } | null = null;
    let handle = 0;
    const cb = (_: number, md: { mediaTime: number; presentedFrames: number }) => {
      if (last && md.presentedFrames > last.n && md.mediaTime > last.t) {
        const est = (md.presentedFrames - last.n) / (md.mediaTime - last.t);
        if (est > 5 && est < 240) fps.current = Math.round(est * (1 / Math.max(0.1, el.playbackRate)) || 30) || 30;
      }
      last = { t: md.mediaTime, n: md.presentedFrames };
      handle = el.requestVideoFrameCallback!(cb);
    };
    handle = el.requestVideoFrameCallback(cb);
    return () => el.cancelVideoFrameCallback?.(handle);
  }, [item]);

  // Sleep timer.
  useEffect(() => {
    if (sleep?.kind !== "at") return;
    const id = setInterval(() => {
      if (Date.now() >= sleep.until) {
        video.current?.pause();
        setSleep(null);
        flash(t("Sleep timer: paused"));
      }
    }, 2000);
    return () => clearInterval(id);
  }, [sleep, flash, t]);

  // Media Session (keyboard media keys, lock screen, headphones).
  useEffect(() => {
    if (!item || typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({ title: item.name, artist: "KissThePDF Video Player" });
    const set = (a: MediaSessionAction, h: MediaSessionActionHandler | null) => {
      try {
        navigator.mediaSession.setActionHandler(a, h);
      } catch {
        // unsupported action
      }
    };
    set("play", () => void video.current?.play());
    set("pause", () => video.current?.pause());
    set("seekbackward", () => seekBy(-prefs.skip));
    set("seekforward", () => seekBy(prefs.skip));
    set("previoustrack", index > 0 ? () => goTo(index - 1) : null);
    set("nexttrack", index < items.length - 1 ? () => goTo(index + 1) : null);
    return () => {
      for (const a of ["play", "pause", "seekbackward", "seekforward", "previoustrack", "nexttrack"] as MediaSessionAction[]) set(a, null);
    };
  }, [item, index, items.length, prefs.skip, seekBy, goTo]);

  // Clean up audio and timers.
  useEffect(
    () => () => {
      graph.current?.close();
      [hideTimer, tapTimer, holdTimer, unlockTimer].forEach((r) => r.current && clearTimeout(r.current));
    },
    []
  );

  // ---------------------------------------------------------------- full screen & sizes
  const isNativeFs = () => {
    const d = document as FsDoc;
    return Boolean(d.fullscreenElement ?? d.webkitFullscreenElement);
  };
  const toggleFullscreen = useCallback(async (force?: boolean) => {
    const el = wrap.current as FsEl | null;
    if (!el) return;
    const d = document as FsDoc;
    const on = isNativeFs() || fillWindow;
    const want = force ?? !on;
    if (!want) {
      if (isNativeFs()) await (d.exitFullscreen ?? d.webkitExitFullscreen)?.call(d).catch(() => {});
      setFillWindow(false);
      setFocusMode(false);
      return;
    }
    const req = el.requestFullscreen ?? el.webkitRequestFullscreen;
    if (req) {
      try {
        await req.call(el);
        return;
      } catch {
        // fall through to filling the window
      }
    }
    // iPhone Safari has no element full screen: fill the window instead so our controls and captions stay.
    setFillWindow(true);
  }, [fillWindow]);

  useEffect(() => {
    const on = () => {
      const fs = isNativeFs();
      setFullscreen(fs);
      if (!fs) setFocusMode(false);
    };
    document.addEventListener("fullscreenchange", on);
    document.addEventListener("webkitfullscreenchange", on);
    return () => {
      document.removeEventListener("fullscreenchange", on);
      document.removeEventListener("webkitfullscreenchange", on);
    };
  }, []);

  useEffect(() => {
    if (!fillWindow) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [fillWindow]);

  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      const w = e.contentRect.width;
      setBoxSize({ w, h: e.contentRect.height });
      setFontPx(Math.max(13, Math.min(44, w / 36)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [items.length]);

  const togglePip = useCallback(async () => {
    const el = video.current;
    if (!el) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await el.requestPictureInPicture();
    } catch {
      flash(t("Picture-in-picture isn't available for this video in this browser."));
    }
  }, [flash, t]);

  const enterFocus = async () => {
    setFocusMode(true);
    setMenu(null);
    await toggleFullscreen(true);
    setControls(false);
  };

  // ---------------------------------------------------------------- controls auto-hide
  const poke = useCallback(() => {
    setControls(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (!video.current?.paused && !menu) setControls(false);
    }, focusMode ? 1500 : 2500);
  }, [menu, focusMode]);

  useEffect(() => {
    if (paused) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- controls always show while paused
      setControls(true);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    } else poke();
  }, [paused, poke]);

  // ---------------------------------------------------------------- keyboard
  useEffect(() => {
    if (!items.length) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inside = target ? wrap.current?.contains(target) : false;
      if (target && target !== document.body && !inside) return;
      if (isEditableTarget(target)) return;
      if (target instanceof HTMLInputElement || target instanceof HTMLSelectElement) return;
      if (locked) return;
      const act = keyAction(e);
      if (!act) return;
      if ((e.key === " " || e.key === "Enter") && target instanceof HTMLButtonElement) return;
      if (target?.getAttribute("role") === "slider" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
      e.preventDefault();
      poke();
      switch (act.kind) {
        case "toggle-play":
          return togglePlay();
        case "seek":
          return seekBy(act.by);
        case "seek-skip":
          return seekBy(act.dir * prefs.skip);
        case "seek-percent":
          return seekTo(((video.current?.duration ?? 0) * act.pct) / 100);
        case "seek-to":
          return seekTo(act.where === "start" ? 0 : (video.current?.duration ?? 0));
        case "volume": {
          setVolume(volume + act.by);
          return flash(t("Volume {percent}%", { percent: Math.round(Math.min(1, Math.max(0, volume + act.by)) * 100) }));
        }
        case "mute":
          return toggleMute();
        case "fullscreen":
          return void toggleFullscreen();
        case "theater":
          return setTheater((v) => !v);
        case "pip":
          return void togglePip();
        case "captions":
          setCaptionsOn((c) => !c);
          return flash(captionsOn ? t("Captions off") : m.tracks.length ? t("Captions on") : t("No captions loaded"));
        case "speed": {
          const s = stepSpeed(speed, act.dir);
          applySpeed(s);
          return flash(speedLabel(s));
        }
        case "frame":
          return frameStep(act.dir);
        case "ab": {
          const next = nextAb(ab, video.current?.currentTime ?? 0);
          setAb(next);
          return flash(next.a === null ? t("Loop cleared") : next.b === null ? t("Loop start {time}: press A again at the end", { time: formatTime(next.a) }) : t("Looping {from}–{to}", { from: formatTime(next.a), to: formatTime(next.b) }));
        }
        case "screenshot":
          return screenshot();
        case "help":
          return setHelp((h) => !h);
        case "next":
          return goTo(index + 1);
        case "prev":
          return goTo(index - 1);
        case "escape":
          setHelp(false);
          setMenu(null);
          if (fillWindow) setFillWindow(false);
          return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items.length, locked, prefs.skip, volume, speed, ab, captionsOn, m.tracks.length, index, fillWindow, poke, togglePlay, seekBy, seekTo, setVolume, toggleMute, toggleFullscreen, togglePip, applySpeed, frameStep, screenshot, goTo, flash, t]);

  // ---------------------------------------------------------------- pointer gestures on the picture
  const reduceMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const onSurfaceDown = (e: React.PointerEvent) => {
    if (locked || e.button > 0) return;
    pointer.current = { x: e.clientX, y: e.clientY, type: e.pointerType, gesture: null, start: e.pointerType === "touch" ? (e.clientX - (surface.current?.getBoundingClientRect().left ?? 0) < (surface.current?.clientWidth ?? 0) / 2 ? pic.brightness : volume) : 0, moved: false };
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = setTimeout(() => {
      const el = video.current;
      if (!el || el.paused || pointer.current?.gesture || pointer.current?.moved) return;
      holding.current = true;
      if (speed < 2) el.playbackRate = 2;
      setHold2x(true);
    }, 500);
  };

  const onSurfaceMove = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") poke();
    const p = pointer.current;
    if (!p || locked) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) p.moved = true;
    if (p.type !== "touch" || !full) return;
    if (!p.gesture && Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx) * 1.5) {
      const r = surface.current!.getBoundingClientRect();
      p.gesture = p.x - r.left < r.width / 2 ? "brightness" : "volume";
      if (holdTimer.current) clearTimeout(holdTimer.current);
    }
    if (p.gesture) {
      const h = surface.current!.clientHeight || 1;
      const delta = -dy / (h * 0.8);
      if (p.gesture === "volume") {
        const nv = Math.min(1, Math.max(0, p.start + delta));
        setVolume(nv);
        setGestureHud({ kind: "volume", value: nv });
      } else {
        const nb = Math.min(2, Math.max(0.3, p.start + delta));
        setPic((x) => ({ ...x, brightness: nb }));
        setGestureHud({ kind: "brightness", value: nb });
      }
    }
  };

  const onSurfaceUp = (e: React.PointerEvent) => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    const p = pointer.current;
    pointer.current = null;
    if (holding.current) {
      holding.current = false;
      setHold2x(false);
      if (video.current) video.current.playbackRate = speed;
      return;
    }
    if (!p || locked) return;
    if (p.gesture) {
      setTimeout(() => setGestureHud(null), 500);
      return;
    }
    if (p.moved) return;
    const r = surface.current!.getBoundingClientRect();
    const zone = tapZone(e.clientX - r.left, r.width);
    const res = feedTap(tap.current, zone, performance.now(), prefs.skip);
    tap.current = res.state;
    const mouse = p.type === "mouse";
    if (res.kind === "pending") {
      if (mouse) {
        togglePlay();
        poke();
      } else {
        if (tapTimer.current) clearTimeout(tapTimer.current);
        tapTimer.current = setTimeout(() => {
          setControls((c) => {
            if (!c) poke();
            return !c;
          });
        }, DOUBLE_TAP_MS + 20);
      }
      return;
    }
    if (tapTimer.current) clearTimeout(tapTimer.current);
    // A mouse's first click already toggled play; undo it on the second click of a double click.
    if (mouse && res.state.count === 2) togglePlay();
    if (res.kind === "fullscreen") {
      if (mouse) togglePlay();
      void toggleFullscreen();
      return;
    }
    seekBy(res.delta);
    setRipple({ side: zone === "back" ? "back" : "forward", total: res.state.total, key: performance.now() });
  };

  useEffect(() => {
    if (!ripple) return;
    const timer = setTimeout(() => setRipple(null), 750);
    return () => clearTimeout(timer);
  }, [ripple]);

  // ---------------------------------------------------------------- lock
  const startUnlock = () => {
    setUnlockHold(true);
    unlockTimer.current = setTimeout(() => {
      setLocked(false);
      setUnlockHold(false);
      flash(t("Unlocked"));
    }, 1000);
  };
  const cancelUnlock = () => {
    setUnlockHold(false);
    if (unlockTimer.current) clearTimeout(unlockTimer.current);
  };

  // ---------------------------------------------------------------- thumbnails & ambient
  const lastThumb = useRef(0);
  const pendingThumb = useRef<number | null>(null);
  const onHoverTime = useCallback((at: number | null) => {
    const tv = thumbVideo.current;
    if (at === null || !tv || !tv.src) return;
    const now = performance.now();
    pendingThumb.current = at;
    if (now - lastThumb.current < 120 || tv.seeking) return;
    lastThumb.current = now;
    tv.currentTime = at;
  }, []);
  useEffect(() => {
    const tv = thumbVideo.current;
    if (!tv) return;
    const draw = () => {
      const c = thumbCanvas.current;
      if (!c || !tv.videoWidth) return;
      const w = 168;
      const h = Math.round((w * tv.videoHeight) / tv.videoWidth);
      if (c.width !== w) c.width = w;
      if (c.height !== h) c.height = h;
      c.getContext("2d")?.drawImage(tv, 0, 0, w, h);
      const want = pendingThumb.current;
      if (want !== null && Math.abs(want - tv.currentTime) > 1) {
        lastThumb.current = performance.now();
        tv.currentTime = want;
      }
    };
    tv.addEventListener("seeked", draw);
    return () => tv.removeEventListener("seeked", draw);
  }, [hasItems]);

  useEffect(() => {
    if (!pic.ambient || !item) return;
    const id = setInterval(() => {
      const el = video.current;
      if (!el || !el.videoWidth || el.readyState < 2) return;
      for (const c of [ambientIn.current, ambientOut.current]) {
        if (!c) continue;
        const ctx = c.getContext("2d");
        if (!ctx) continue;
        try {
          ctx.globalAlpha = 0.35;
          ctx.drawImage(el, 0, 0, c.width, c.height);
        } catch {
          // frame not ready
        }
      }
    }, reduceMotion ? 1500 : 200);
    return () => clearInterval(id);
  }, [pic.ambient, item, reduceMotion]);

  // ---------------------------------------------------------------- derived
  const offsetT = time - m.offset;
  const cueAt = (tr: Track | null) => (tr ? tr.cues.find((c) => offsetT >= c.start && offsetT < c.end)?.text ?? null : null);
  const line = captionsOn ? cueAt(activeTrack) : null;
  const line2 = captionsOn ? cueAt(secondTrack) : null;
  const chapter = [...m.chapters].reverse().find((c) => c.time <= time + 0.01);

  const rotated = pic.rotate === 90 || pic.rotate === 270;
  const rotScale = rotated && boxSize.w && boxSize.h ? Math.min(boxSize.w / boxSize.h, boxSize.h / boxSize.w) : 1;
  const transform = `rotate(${pic.rotate}deg) scale(${(pic.mirror ? -1 : 1) * pic.zoom * rotScale}, ${pic.zoom * rotScale})`;
  const filter = [
    pic.brightness !== 1 && `brightness(${pic.brightness})`,
    pic.contrast !== 1 && `contrast(${pic.contrast})`,
    pic.saturation !== 1 && `saturate(${pic.saturation})`,
    pic.hue !== 0 && `hue-rotate(${pic.hue}deg)`,
    pic.sharpen > 0 && `url(#${filterId}-sharp)`,
  ]
    .filter(Boolean)
    .join(" ");
  const k = pic.sharpen * 1.2;
  const showUi = controls || paused || menu !== null;

  const updateMeta = (patch: Partial<ItemMeta>) => {
    if (!item) return;
    setMeta((all) => ({ ...all, [item.id]: { ...(all[item.id] ?? EMPTY_META), ...patch } }));
  };
  const addTrack = (track: Track, makeActive: boolean) => {
    if (!item) return;
    setMeta((all) => {
      const cur = all[item.id] ?? EMPTY_META;
      return { ...all, [item.id]: { ...cur, tracks: [...cur.tracks, track], active: makeActive || !cur.active ? track.id : cur.active } };
    });
    setCaptionsOn(true);
  };
  const setChapters = useCallback(
    (c: Marker[]) => {
      if (!item) return;
      setMeta((all) => ({ ...all, [item.id]: { ...(all[item.id] ?? EMPTY_META), chapters: c } }));
    },
    [item]
  );

  const VolIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  // ---------------------------------------------------------------- render
  if (yt) return <YouTubeWatch initial={yt} onClose={() => setYt(null)} />;
  if (!items.length) {
    return (
      <Workbench>
        <FileDropZone
          accept={VIDEO_ACCEPT + ",.srt,.vtt"}
          multiple
          onFiles={addFiles}
          title={msg("Open videos to watch")}
          subtitle={msg("Drop one or more videos (and SRT/VTT captions) or click to choose. They play from your device: nothing is uploaded.")}
          formatsLabel={msg("MP4 · WebM · MOV · MKV (if your browser can decode it) · Local playback")}
        />
        <p className="text-center text-[12.5px] text-ink-muted">{t("No feeds, no recommendations, no ads: just your video. Press ? in the player for keyboard shortcuts.")}</p>
        <YouTubeLinkForm onOpen={setYt} />
      </Workbench>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "playlist", label: t("Playlist ({count})", { count: items.length }) },
    { id: "captions", label: t("Captions") },
    { id: "sound", label: t("Sound") },
    { id: "picture", label: t("Picture") },
    { id: "ai", label: t("AI") },
  ];

  return (
    <Workbench>
      <input ref={fileInput} type="file" accept={VIDEO_ACCEPT + ",.srt,.vtt"} multiple hidden onChange={(e) => {
        if (e.target.files) addFiles([...e.target.files]);
        e.target.value = "";
      }} />
      <input ref={subInput} type="file" accept=".srt,.vtt,text/vtt" hidden onChange={(e) => {
        const f = e.target.files?.[0];
        if (f && item) void addSubtitleFile(f, item.id);
        e.target.value = "";
      }} />
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id={`${filterId}-sharp`}>
          <feConvolveMatrix order="3" preserveAlpha="true" kernelMatrix={`0 ${-k} 0 ${-k} ${1 + 4 * k} ${-k} 0 ${-k} 0`} />
        </filter>
      </svg>

      <div className={cn("grid gap-4", !theater && "xl:grid-cols-[minmax(0,1fr)_340px]")}>
        <div className="relative min-w-0">
          {pic.ambient && !full && (
            <canvas ref={ambientOut} width={32} height={18} aria-hidden="true" className="pointer-events-none absolute inset-x-4 inset-y-2 h-[calc(100%-1rem)] w-[calc(100%-2rem)] opacity-45 blur-[44px] saturate-150 motion-reduce:opacity-30" />
          )}
          <div
            ref={wrap}
            className={cn(
              "group/player relative isolate overflow-hidden bg-black text-white select-none",
              fillWindow ? "fixed inset-0 z-[100]" : fullscreen ? "h-full w-full" : "aspect-video w-full rounded-xl border-2 border-ink shadow-chunky",
              !showUi && "cursor-none"
            )}
            style={{ fontSize: `${fontPx}px` }}
            onPointerMove={(e) => e.pointerType === "mouse" && poke()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files.length) addFiles([...e.dataTransfer.files]);
            }}
          >
            {pic.ambient && <canvas ref={ambientIn} width={32} height={18} aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 opacity-60 blur-2xl" />}
            <video
              ref={video}
              playsInline
              preload="metadata"
              className="absolute inset-0 h-full w-full transition-transform duration-200 motion-reduce:transition-none"
              style={{ objectFit: pic.fit, transform, filter: filter || undefined }}
            />
            <video ref={thumbVideo} muted playsInline preload="auto" className="hidden" aria-hidden="true" />

            <div
              ref={surface}
              className={cn("absolute inset-0 z-[5]", full && "touch-none")}
              onPointerDown={onSurfaceDown}
              onPointerMove={onSurfaceMove}
              onPointerUp={onSurfaceUp}
              onPointerCancel={() => {
                if (holdTimer.current) clearTimeout(holdTimer.current);
                pointer.current = null;
              }}
              onContextMenu={(e) => pointer.current?.type === "touch" && e.preventDefault()}
              aria-hidden="true"
            />

            <CaptionOverlay lines={line} second={line2} size={prefs.captions.size} color={prefs.captions.color} bg={prefs.captions.bg} bottom={showUi ? Math.max(prefs.captions.bottom, 17) : prefs.captions.bottom} minPx={showUi ? 64 : 0} />

            {error && (
              <div className="absolute inset-x-4 top-4 z-20 rounded-lg bg-red-600/90 p-3 text-[13px] leading-snug text-white">
                {error}{" "}
                <Link href="/video-converter" className="font-bold underline">
                  {t("Open Video Converter")}
                </Link>
              </div>
            )}

            {ripple && (
              <div
                key={ripple.key}
                className={cn(
                  "pointer-events-none absolute inset-y-0 z-10 flex w-1/3 items-center justify-center bg-white/10 motion-safe:animate-pulse",
                  ripple.side === "back" ? "left-0 rounded-r-[50%]" : "right-0 rounded-l-[50%]"
                )}
              >
                <span className="flex flex-col items-center text-[0.85em] font-bold">
                  {ripple.side === "back" ? <ChevronsLeft size={32} aria-hidden="true" /> : <ChevronsRight size={32} aria-hidden="true" />}
                  {t("{count} seconds", { count: Math.abs(ripple.total) })}
                </span>
              </div>
            )}
            {hold2x && <div className="pointer-events-none absolute left-1/2 top-4 z-20 -translate-x-1/2 rounded-full bg-black/70 px-3 py-1 text-[13px] font-bold">2× ▶▶</div>}
            {gestureHud && (
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-black/75 px-4 py-2 text-center text-[13px] font-bold">
                {gestureHud.kind === "volume" ? t("Volume") : t("Brightness")} {Math.round(gestureHud.value * 100)}%
              </div>
            )}
            {toast && (
              <div className="absolute left-1/2 top-4 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/80 px-3 py-1.5 text-[13px] font-bold" role="status">
                {toast.text}
                {toast.action && (
                  <button type="button" className="rounded-full bg-white px-2 py-0.5 text-[12px] text-neutral-900" onClick={() => {
                    toast.action!.run();
                    setToast(null);
                  }}>
                    {toast.action.label}
                  </button>
                )}
              </div>
            )}

            {/* Title bar */}
            <div className={cn("pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/70 to-transparent px-4 pb-8 pt-3 transition-opacity duration-300", showUi && !focusMode ? "opacity-100" : "opacity-0")}>
              <p className="truncate text-[14px] font-bold">{item?.name}</p>
              <p className="text-[11.5px] text-white/70">
                {resolutionLabel(size.w, size.h)}
                {size.w ? ` · ${size.w}×${size.h}` : ""}
                {sleep && ` · ${sleep.kind === "end" ? t("Sleep timer at the end") : t("Sleep timer on")}`}
              </p>
            </div>

            {/* Big play button when paused */}
            {paused && !error && (
              <button type="button" aria-label={t("Play")} onClick={togglePlay} className="absolute left-1/2 top-1/2 z-10 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
                <Play size={30} className="translate-x-0.5" fill="currentColor" aria-hidden="true" />
              </button>
            )}

            {/* Controls */}
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-2 pb-1.5 pt-10 transition-opacity duration-300 sm:px-3",
                showUi ? "opacity-100 [&>*]:pointer-events-auto" : "opacity-0"
              )}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <SeekBar
                time={time}
                duration={duration}
                buffered={buffered}
                chapters={m.chapters}
                loop={ab}
                onSeek={seekTo}
                onScrub={(on) => (scrubbing.current = on)}
                onHover={onHoverTime}
                preview={<canvas ref={thumbCanvas} width={168} height={94} className="mx-auto block max-w-[168px] rounded-md border border-white/40 bg-black shadow-lg" />}
              />
              <div className="relative flex items-center gap-0.5">
                <PBtn label={paused ? msg("Play (k)") : msg("Pause (k)")} onClick={togglePlay}>
                  {paused ? <Play size={20} fill="currentColor" aria-hidden="true" /> : <Pause size={20} fill="currentColor" aria-hidden="true" />}
                </PBtn>
                {items.length > 1 && (
                  <>
                    <PBtn label={msg("Previous video (Shift+P)")} disabled={index === 0} onClick={() => goTo(index - 1)} className="hidden sm:inline-flex">
                      <SkipBack size={18} aria-hidden="true" />
                    </PBtn>
                    <PBtn label={msg("Next video (Shift+N)")} disabled={index >= items.length - 1} onClick={() => goTo(index + 1)}>
                      <SkipForward size={18} aria-hidden="true" />
                    </PBtn>
                  </>
                )}
                <div className="group/vol flex items-center">
                  <PBtn label={muted ? msg("Unmute (m)") : msg("Mute (m)")} onClick={toggleMute}>
                    <VolIcon size={19} aria-hidden="true" />
                  </PBtn>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={muted ? 0 : volume}
                    aria-label={t("Volume")}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="hidden w-0 opacity-0 accent-white transition-[width,opacity] duration-200 focus:w-20 focus:opacity-100 group-hover/vol:w-20 group-hover/vol:opacity-100 sm:block"
                  />
                  {fx.gain > 1 && <span className="ml-1 hidden rounded bg-white/15 px-1 text-[10.5px] font-bold sm:inline">{Math.round(fx.gain * 100)}%</span>}
                </div>
                <span className="ml-0.5 whitespace-nowrap font-mono text-[11px] tabular-nums text-white/90 sm:ml-1 sm:text-[12px]">
                  {formatTime(time)}
                  <span className="hidden min-[380px]:inline"> / {formatTime(duration)}</span>
                </span>
                {chapter && <span className="ml-2 hidden min-w-0 truncate text-[12px] font-bold text-white/85 md:inline">· {chapter.title}</span>}
                <span className="flex-1" />
                <button
                  type="button"
                  data-menu-toggle
                  aria-label={t("Speed {speed}", { speed: speedLabel(speed) })}
                  aria-expanded={menu === "speed"}
                  onClick={() => setMenu((x) => (x === "speed" ? null : "speed"))}
                  className={cn("h-8 shrink-0 rounded-full px-2 font-mono text-[12px] font-bold hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white", speed !== 1 && "bg-white/20")}
                >
                  {speedLabel(speed)}
                </button>
                <PBtn label={captionsOn ? msg("Captions off (c)") : msg("Captions on (c)")} active={captionsOn && m.tracks.length > 0} onClick={() => {
                  if (!m.tracks.length) {
                    setTab("captions");
                    flash(t("No captions yet: load an SRT/VTT or make them with AI"));
                  }
                  setCaptionsOn((c) => !c);
                }}>
                  <Captions size={19} aria-hidden="true" />
                </PBtn>
                <PBtn label={msg("Settings")} data-menu-toggle aria-expanded={menu === "settings"} active={menu === "settings"} onClick={() => setMenu((x) => (x === "settings" ? null : "settings"))}>
                  <Settings size={18} aria-hidden="true" />
                </PBtn>
                <PBtn label={msg("Lock the screen (hold the lock to unlock)")} onClick={() => {
                  setLocked(true);
                  setMenu(null);
                }} className="hidden sm:inline-flex">
                  <Lock size={17} aria-hidden="true" />
                </PBtn>
                {pipOk && (
                  <PBtn label={msg("Picture-in-picture (i)")} onClick={() => void togglePip()} className="hidden sm:inline-flex">
                    <PictureInPicture2 size={18} aria-hidden="true" />
                  </PBtn>
                )}
                {!full && (
                  <PBtn label={theater ? msg("Default view (t)") : msg("Theater mode (t)")} active={theater} onClick={() => setTheater((v) => !v)} className="hidden lg:inline-flex">
                    <RectangleHorizontal size={18} aria-hidden="true" />
                  </PBtn>
                )}
                {!focusMode && (
                  <PBtn label={msg("Focus mode: full screen, nothing else")} onClick={() => void enterFocus()} className="hidden sm:inline-flex">
                    <Focus size={18} aria-hidden="true" />
                  </PBtn>
                )}
                <PBtn label={full ? msg("Exit full screen (f)") : msg("Full screen (f)")} onClick={() => void toggleFullscreen()}>
                  {full ? <Minimize size={18} aria-hidden="true" /> : <Maximize size={18} aria-hidden="true" />}
                </PBtn>

                <PMenu open={menu === "speed"} onClose={() => setMenu(null)} label={msg("Playback speed")} maxHeight={boxSize.h - 64}>
                  <MenuLabel>{t("Speed")}</MenuLabel>
                  <div className="grid grid-cols-5 gap-1">
                    {SPEED_PRESETS.map((s) => (
                      <button key={s} type="button" onClick={() => applySpeed(s)} aria-pressed={Math.abs(speed - s) < 0.001} className={cn("rounded-md px-1 py-1 font-mono text-[12px] font-bold", Math.abs(speed - s) < 0.001 ? "bg-white text-neutral-900" : "hover:bg-white/10")}>
                        {s}×
                      </button>
                    ))}
                  </div>
                  <div className="mt-3">
                    <Range dark label={msg("Fine")} value={speed} min={0.1} max={16} step={0.05} onChange={applySpeed} format={speedLabel} />
                  </div>
                  <label className="mt-3 flex items-center gap-2 text-[12.5px]">
                    <input type="checkbox" checked={prefs.preservePitch} onChange={(e) => setPrefs({ preservePitch: e.target.checked })} className="accent-white" />
                    {t("Keep voices at normal pitch")}
                  </label>
                  {isFirefox() && speed > 4 && <p className="mt-2 text-[11.5px] text-amber-200">{t("Firefox mutes the sound above 4×.")}</p>}
                  <p className="mt-2 text-[11.5px] text-white/60">{t("Press and hold the picture for 2× while you hold.")}</p>
                </PMenu>

                <PMenu open={menu === "settings"} onClose={() => setMenu(null)} label={msg("Player settings")} maxHeight={boxSize.h - 64}>
                  <MenuLabel>{t("Double-tap and J / L skip")}</MenuLabel>
                  <DarkPills label={msg("Skip seconds")} value={prefs.skip} onChange={(skip) => setPrefs({ skip })} options={[5, 10, 15, 30].map((s) => ({ value: s, label: `${s} s` }))} />
                  <MenuLabel>{t("Repeat")}</MenuLabel>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => setLoopOne((l) => !l)} aria-pressed={loopOne} className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold", loopOne ? "border-white bg-white text-neutral-900" : "border-white/25")}>
                      <Repeat1 size={13} aria-hidden="true" /> {t("Loop this video")}
                    </button>
                    <button type="button" onClick={() => {
                      const next = nextAb(ab, video.current?.currentTime ?? 0);
                      setAb(next);
                    }} className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold", ab.a !== null ? "border-amber-300 bg-amber-300 text-neutral-900" : "border-white/25")}>
                      <Repeat size={13} aria-hidden="true" /> {ab.a === null ? t("Set loop start (A)") : ab.b === null ? t("Set loop end (from {time})", { time: formatTime(ab.a) }) : t("Clear {from}–{to}", { from: formatTime(ab.a), to: formatTime(ab.b) })}
                    </button>
                  </div>
                  <label className="mt-2 flex items-center gap-2 text-[12.5px]">
                    <input type="checkbox" checked={prefs.autoNext} onChange={(e) => setPrefs({ autoNext: e.target.checked })} className="accent-white" />
                    {t("Autoplay the next video")}
                  </label>
                  <MenuLabel>
                    <span className="inline-flex items-center gap-1">
                      <Timer size={11} aria-hidden="true" /> {t("Sleep timer")}
                    </span>
                  </MenuLabel>
                  <div className="flex flex-wrap gap-1.5">
                    {SLEEP_CHOICES.map((min) => (
                      <button key={min} type="button" onClick={() => {
                        setSleep({ kind: "at", until: Date.now() + min * 60000 });
                        flash(t("Pausing in {count} minutes", { count: min }));
                      }} className="rounded-full border border-white/25 px-2.5 py-1 text-xs font-bold hover:bg-white/10">
                        {t("{count} min", { count: min })}
                      </button>
                    ))}
                    <button type="button" onClick={() => setSleep({ kind: "end" })} className={cn("rounded-full border px-2.5 py-1 text-xs font-bold", sleep?.kind === "end" ? "border-white bg-white text-neutral-900" : "border-white/25 hover:bg-white/10")}>
                      {t("End of video")}
                    </button>
                    {sleep && (
                      <button type="button" onClick={() => setSleep(null)} className="rounded-full border border-white/25 px-2.5 py-1 text-xs font-bold hover:bg-white/10">
                        {t("Off")}
                      </button>
                    )}
                  </div>
                  <MenuLabel>{t("Picture")}</MenuLabel>
                  <p className="text-[12px] text-white/80">
                    {size.w ? t("{resolution} · {width}×{height}, played at its real resolution.", { resolution: resolutionLabel(size.w, size.h), width: String(size.w), height: String(size.h) }) : t("Loading…")}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <button type="button" onClick={() => {
                      setMenu(null);
                      screenshot();
                    }} className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2.5 py-1 text-xs font-bold hover:bg-white/10">
                      <Camera size={13} aria-hidden="true" /> {t("Screenshot (s)")}
                    </button>
                    <button type="button" onClick={() => {
                      setMenu(null);
                      setHelp(true);
                    }} className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2.5 py-1 text-xs font-bold hover:bg-white/10">
                      <Keyboard size={13} aria-hidden="true" /> {t("Shortcuts (?)")}
                    </button>
                    <button type="button" onClick={() => {
                      setMenu(null);
                      setLocked(true);
                    }} className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2.5 py-1 text-xs font-bold hover:bg-white/10 sm:hidden">
                      <Lock size={13} aria-hidden="true" /> {t("Lock screen")}
                    </button>
                    {!focusMode && (
                      <button type="button" onClick={() => void enterFocus()} className="inline-flex items-center gap-1 rounded-full border border-white/25 px-2.5 py-1 text-xs font-bold hover:bg-white/10 sm:hidden">
                        <Expand size={13} aria-hidden="true" /> {t("Focus mode")}
                      </button>
                    )}
                  </div>
                </PMenu>
              </div>
            </div>

            {/* Lock layer */}
            {locked && (
              <div className="absolute inset-0 z-40" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  aria-label={t("Locked. Press and hold for one second to unlock")}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    startUnlock();
                  }}
                  onPointerUp={cancelUnlock}
                  onPointerCancel={cancelUnlock}
                  onContextMenu={(e) => e.preventDefault()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (!e.repeat) startUnlock();
                    }
                  }}
                  onKeyUp={cancelUnlock}
                  className="absolute left-1/2 top-4 flex -translate-x-1/2 touch-none items-center gap-2 rounded-full bg-black/70 px-3 py-2 text-[13px] font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                >
                  <span className="relative inline-flex">
                    {unlockHold ? <Unlock size={16} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}
                  </span>
                  {t("Locked · hold to unlock")}
                  <span className="absolute inset-x-3 bottom-1 h-0.5 overflow-hidden rounded bg-white/20">
                    <span className={cn("block h-full bg-white", unlockHold ? "w-full transition-[width] duration-1000 ease-linear" : "w-0")} />
                  </span>
                </button>
              </div>
            )}

            {/* Shortcuts sheet */}
            {help && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-label={t("Keyboard shortcuts")} onPointerDown={(e) => e.stopPropagation()}>
                <div className="kp-scroll max-h-full w-full max-w-md overflow-y-auto rounded-xl bg-neutral-900 p-4 text-[13px]">
                  <div className="mb-2 flex items-center justify-between">
                    <p className="font-bold">{t("Keyboard shortcuts")}</p>
                    <PBtn label={msg("Close")} onClick={() => setHelp(false)}>
                      <X size={16} aria-hidden="true" />
                    </PBtn>
                  </div>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                    {SHORTCUTS.map(([key, what]) => (
                      <div key={key} className="contents">
                        <dt className="font-mono text-[12px] font-bold text-white">{key}</dt>
                        <dd className="text-white/80">{t(what)}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-3 text-[12px] text-white/65">
                    {t("Touch: double-tap the left or right side to skip {seconds} s (keep tapping to add more), tap once to show the controls, press and hold for 2×. In full screen, swipe up or down on the right for volume and on the left for brightness.", { seconds: prefs.skip })}
                  </p>
                </div>
              </div>
            )}
          </div>
          <p className="mt-2 text-[11.5px] text-ink-muted">
            {t("Playing from your device. Nothing is uploaded.")} <span className="hidden sm:inline">{t("Press ? for shortcuts.")}</span>
            {fx.eightD && ` ${t("8D audio is on: use headphones.")}`}
          </p>
          {sleep?.kind === "at" && <p className="sr-only">{t("Sleep timer set.")}</p>}
        </div>

        <aside className="min-w-0 rounded-xl border-2 border-ink bg-white shadow-chunky-sm">
          <div role="tablist" aria-label={t("Player panels")} className="flex flex-wrap gap-1 border-b-2 border-ink bg-cream p-2">
            {tabs.map((entry) => (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={tab === entry.id}
                onClick={() => setTab(entry.id)}
                className={cn("shrink-0 rounded-full border-2 border-ink px-3 py-1 text-xs font-bold text-ink", tab === entry.id ? "bg-butter shadow-chunky-sm" : "bg-white hover:bg-butter/40")}
              >
                {entry.label}
              </button>
            ))}
          </div>
          <div role="tabpanel" className={cn("p-3", !theater && "xl:kp-scroll xl:max-h-[min(calc(100vh-12rem),720px)] xl:overflow-y-auto")}>
            {tab === "playlist" && (
              <PlaylistPanel items={items} index={index} onPick={goTo} onRemove={removeItem} onMove={moveItem} onAdd={() => fileInput.current?.click()} autoNext={prefs.autoNext} setAutoNext={(autoNext) => setPrefs({ autoNext })} />
            )}
            {tab === "captions" && (
              <CaptionsPanel
                tracks={m.tracks}
                active={m.active}
                second={m.second}
                setActive={(active) => {
                  updateMeta({ active, second: m.second === active ? null : m.second });
                  setCaptionsOn(Boolean(active));
                }}
                setSecond={(second) => updateMeta({ second })}
                onImport={() => subInput.current?.click()}
                onRemoveTrack={(id) => updateMeta({ tracks: m.tracks.filter((tr) => tr.id !== id), active: m.active === id ? null : m.active, second: m.second === id ? null : m.second })}
                offset={m.offset}
                setOffset={(offset) => updateMeta({ offset })}
                style={prefs.captions}
                setStyle={(captions) => setPrefs({ captions })}
                time={time}
                onSeek={seekTo}
                baseName={baseName(item?.name ?? "captions")}
                chapters={m.chapters}
              />
            )}
            {tab === "sound" && <SoundPanel fx={fx} setFx={setFx} />}
            {tab === "picture" && (
              <PicturePanel
                pic={pic}
                setPic={(p) => {
                  setPic(p);
                  if (p.ambient !== prefs.ambient) setPrefs({ ambient: p.ambient });
                }}
                size={size}
              />
            )}
            {tab === "ai" && (
              <AiPanel item={item} tracks={m.tracks} active={m.active} duration={duration} addTrack={addTrack} setSecond={(second) => updateMeta({ second })} setChapters={setChapters} />
            )}
          </div>
          {speed > 4 && isFirefox() && (
            <div className="p-3 pt-0">
              <Notice tone="warning">{t("Firefox plays without sound above 4×.")}</Notice>
            </div>
          )}
          <div className="border-t-2 border-ink/15 p-3 text-[11.5px] text-ink-muted">
            <Gauge size={12} className="mr-1 inline" aria-hidden="true" />
            {speedLabel(speed)} · {resolutionLabel(size.w, size.h) || "—"} · {t("skip {seconds} s", { seconds: prefs.skip })}
          </div>
        </aside>
      </div>
    </Workbench>
  );
}
