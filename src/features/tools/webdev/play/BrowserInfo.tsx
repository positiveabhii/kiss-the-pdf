"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/i18n/link";
import { CopyButton, DownloadButton, Panel, ResultHero } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { aspectRatio, reportText, utcOffsetLabel, yesNo, type InfoRow, type InfoSection } from "./browser-info-core";
import { parseUa, summarizeUa } from "./ua-core";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

type Nav = Navigator & {
  deviceMemory?: number;
  connection?: { effectiveType?: string; downlink?: number; saveData?: boolean };
  gpu?: { requestAdapter: () => Promise<{ info?: { vendor?: string; architecture?: string } } | null> };
  globalPrivacyControl?: boolean;
  userAgentData?: { brands?: { brand: string; version: string }[]; mobile?: boolean; platform?: string };
};

const mq = (q: string) => typeof window !== "undefined" && window.matchMedia(q).matches;

function webglInfo(): { webgl: boolean; webgl2: boolean; renderer: string } {
  try {
    const c = document.createElement("canvas");
    const gl2 = c.getContext("webgl2");
    const gl = gl2 ?? c.getContext("webgl");
    let renderer = "";
    if (gl) {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    }
    return { webgl: !!gl, webgl2: !!gl2, renderer };
  } catch {
    return { webgl: false, webgl2: false, renderer: "" };
  }
}

function storageWorks(): boolean {
  try {
    const k = "__kp_test__";
    localStorage.setItem(k, "1");
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

type Live = { vw: number; vh: number; online: boolean; dark: boolean; dpr: number; orientation: string };

function readLive(): Live {
  return {
    vw: window.innerWidth,
    vh: window.innerHeight,
    online: navigator.onLine,
    dark: mq("(prefers-color-scheme: dark)"),
    dpr: window.devicePixelRatio || 1,
    orientation: screen.orientation?.type ?? (window.innerWidth > window.innerHeight ? "landscape" : "portrait"),
  };
}

/** "What is my browser": everything the page can see about the browser, screen and device. */
export default function BrowserInfo() {
  const t = useT();
  const nav = navigator as Nav;
  const [live, setLive] = useState<Live>(readLive);
  const [gpu, setGpu] = useState<{ state: "checking" | "yes" | "no" | "no-adapter"; detail?: string }>(() => ({ state: "gpu" in navigator ? "checking" : "no" }));
  const gl = useMemo(() => webglInfo(), []);
  const ua = useMemo(() => parseUa(navigator.userAgent, t), [t]);

  useEffect(() => {
    const update = () => setLive(readLive());
    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    window.addEventListener("resize", update);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    dark.addEventListener("change", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      dark.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!nav.gpu) return;
    let alive = true;
    nav.gpu
      .requestAdapter()
      .then((a) => {
        if (!alive) return;
        const info = a?.info;
        setGpu(a ? { state: "yes", detail: info?.vendor ? [info.vendor, info.architecture].filter(Boolean).join(", ") : undefined } : { state: "no-adapter" });
      })
      .catch(() => alive && setGpu({ state: "no-adapter" }));
    return () => {
      alive = false;
    };
  }, [nav.gpu]);

  const sections: InfoSection[] = useMemo(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions();
    const offset = new Date().getTimezoneOffset();
    const brands = nav.userAgentData?.brands?.filter((b) => !/not.?a.?brand/i.test(b.brand)).map((b) => `${b.brand} ${b.version}`).join(", ");
    const unknown = t("Unknown");
    const feature = (label: string, ok: boolean): InfoRow => ({ label, value: yesNo(ok, t), ok });
    const gpuValue =
      gpu.state === "checking"
        ? t("Checking…")
        : gpu.state === "yes"
          ? gpu.detail
            ? t("Yes ({detail})", { detail: gpu.detail })
            : t("Yes")
          : gpu.state === "no"
            ? t("No")
            : t("API present, no adapter");
    const notifications = typeof Notification !== "undefined";
    return [
      {
        title: t("Browser"),
        rows: [
          { label: t("Browser"), value: [ua.browser, ua.browserVersion].filter(Boolean).join(" ") || unknown },
          { label: t("Engine"), value: [ua.engine, ua.engineVersion].filter(Boolean).join(" ") || unknown },
          { label: t("Operating system"), value: [ua.os, ua.osVersionName || ua.osVersion].filter(Boolean).join(" ") || unknown },
          { label: t("Device type"), value: ua.platform || unknown },
          ...(brands ? [{ label: t("Client hints brands"), value: brands }] : []),
          { label: t("User agent"), value: navigator.userAgent },
        ],
      },
      {
        title: t("Screen and window"),
        rows: [
          { label: t("Screen size"), value: t("{width} × {height} CSS px ({ratio})", { width: String(screen.width), height: String(screen.height), ratio: aspectRatio(screen.width, screen.height) }) },
          { label: t("Available screen"), value: `${screen.availWidth} × ${screen.availHeight}` },
          { label: t("Device pixel ratio"), value: String(Math.round(live.dpr * 100) / 100) },
          { label: t("Physical pixels"), value: `${Math.round(screen.width * live.dpr)} × ${Math.round(screen.height * live.dpr)}` },
          { label: t("Viewport"), value: `${live.vw} × ${live.vh}` },
          { label: t("Colour depth"), value: t("{bits}-bit", { bits: screen.colorDepth }) },
          { label: t("Orientation"), value: live.orientation },
        ],
      },
      {
        title: t("Language and time"),
        rows: [
          { label: t("Language"), value: navigator.language },
          { label: t("Languages"), value: (navigator.languages ?? []).join(", ") || navigator.language },
          { label: t("Time zone"), value: tz.timeZone || unknown },
          { label: t("UTC offset"), value: utcOffsetLabel(offset) },
          { label: t("Locale format"), value: `${tz.locale} · ${new Date().toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}` },
        ],
      },
      {
        title: t("Device and network"),
        rows: [
          { label: t("CPU threads"), value: navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : unknown },
          { label: t("Device memory"), value: nav.deviceMemory ? t("{size} GB or more (rounded)", { size: String(nav.deviceMemory) }) : t("Not exposed") },
          { label: t("Touch points"), value: String(navigator.maxTouchPoints ?? 0) },
          { label: t("Pointer"), value: mq("(pointer: coarse)") ? t("Coarse (touch)") : mq("(pointer: fine)") ? t("Fine (mouse/trackpad)") : t("None") },
          { label: t("Online"), value: yesNo(live.online, t) },
          ...(nav.connection?.effectiveType ? [{ label: t("Connection"), value: `${nav.connection.effectiveType}${nav.connection.downlink ? `, ~${nav.connection.downlink} Mbps` : ""}${nav.connection.saveData ? `, ${t("Data Saver on")}` : ""}` }] : []),
          ...(gl.renderer ? [{ label: t("GPU (WebGL)"), value: gl.renderer }] : []),
        ],
      },
      {
        title: t("Privacy and preferences"),
        rows: [
          { label: t("Cookies enabled"), value: yesNo(navigator.cookieEnabled, t) },
          { label: t("Do Not Track"), value: navigator.doNotTrack === "1" ? t("On") : navigator.doNotTrack === "0" ? t("Off") : t("Not set") },
          { label: t("Global Privacy Control"), value: nav.globalPrivacyControl === undefined ? t("Not supported") : nav.globalPrivacyControl ? t("On") : t("Off") },
          { label: t("Colour scheme"), value: live.dark ? t("Dark") : t("Light") },
          { label: t("Reduced motion"), value: mq("(prefers-reduced-motion: reduce)") ? t("Reduce") : t("No preference") },
          { label: t("Contrast"), value: mq("(prefers-contrast: more)") ? t("More") : mq("(prefers-contrast: less)") ? t("Less") : t("No preference") },
        ],
      },
      {
        title: t("Features"),
        rows: [
          { label: "WebGPU", value: gpuValue, ok: gpu.state === "yes", pending: gpu.state === "checking" },
          feature("WebAssembly", typeof WebAssembly === "object"),
          feature("WebGL", gl.webgl),
          feature("WebGL 2", gl.webgl2),
          feature("Service Worker", "serviceWorker" in navigator),
          feature("Web Workers", typeof Worker !== "undefined"),
          feature("IndexedDB", typeof indexedDB !== "undefined"),
          feature("localStorage", storageWorks()),
          feature("Clipboard API", !!navigator.clipboard),
          feature("WebRTC", typeof RTCPeerConnection !== "undefined"),
          feature("Web Share", typeof navigator.share === "function"),
          { label: t("Notifications"), value: notifications ? t("Yes ({detail})", { detail: Notification.permission }) : t("No"), ok: notifications },
          { label: t("Secure context"), value: yesNo(window.isSecureContext, t), ok: window.isSecureContext },
        ],
      },
    ];
  }, [live, gpu, gl, ua, nav, t]);

  const report = () => reportText(sections, t("Browser information ({date})", { date: new Date().toISOString() }));

  return (
    <div className="w-full space-y-3 text-left">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-stretch">
        <ResultHero label={msg("Your browser")} value={summarizeUa(ua, t)} sub={`${t("Viewport {width} × {height}", { width: String(live.vw), height: String(live.vh) })} · ${Intl.DateTimeFormat().resolvedOptions().timeZone ?? ""}`} />
        <div className="flex flex-row flex-wrap items-center gap-2 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm md:flex-col md:items-stretch md:justify-center">
          <CopyButton text={report} label={msg("Copy report")} />
          <DownloadButton data={report} fileName="browser-info.txt" label={msg("Download .txt")} />
        </div>
      </div>

      <div className="kp-scroll grid gap-3 md:grid-cols-2 lg:max-h-[calc(100dvh-340px)] lg:grid-cols-3 lg:overflow-y-auto lg:pr-1">
        {sections.map((s) => (
          <Panel key={s.title} title={s.title} bodyClassName="p-0">
            <dl className="divide-y divide-ink/10 text-[12.5px]">
              {s.rows.map((r) => {
                const feature = r.ok !== undefined;
                return (
                  <div key={r.label} className="flex items-start justify-between gap-3 px-3 py-1.5">
                    <dt className="shrink-0 text-ink-muted">{r.label}</dt>
                    <dd
                      className={cn(
                        "min-w-0 break-words text-right font-mono font-semibold text-ink",
                        r.label === t("User agent") && "text-[11px] font-normal",
                        feature && "rounded px-1.5 text-[11.5px]",
                        feature && (r.ok ? "bg-mint-soft" : r.pending ? "bg-cream" : "bg-coral-soft")
                      )}
                    >
                      {r.value}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </Panel>
        ))}
      </div>
      <p className="text-[11px] text-ink-muted">
        {rich(t("Read from your browser on this page only; nothing is sent anywhere. Paste any other user agent string into the <a>User Agent Parser</a>."), {
          a: (c) => (
            <Link href="/user-agent-parser" className="font-bold underline">
              {c}
            </Link>
          ),
        })}
      </p>
    </div>
  );
}
