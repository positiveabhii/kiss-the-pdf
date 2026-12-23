"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/i18n/link";
import { CopyButton, DownloadButton, Panel, ResultHero } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import { aspectRatio, reportText, utcOffsetLabel, yesNo, type InfoSection } from "./browser-info-core";
import { parseUa, summarizeUa } from "./ua-core";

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
  const nav = navigator as Nav;
  const [live, setLive] = useState<Live>(readLive);
  const [gpu, setGpu] = useState<string>(() => ("gpu" in navigator ? "Checking…" : "No"));
  const gl = useMemo(() => webglInfo(), []);
  const ua = useMemo(() => parseUa(navigator.userAgent), []);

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
        setGpu(a ? `Yes${info?.vendor ? ` (${[info.vendor, info.architecture].filter(Boolean).join(", ")})` : ""}` : "API present, no adapter");
      })
      .catch(() => alive && setGpu("API present, no adapter"));
    return () => {
      alive = false;
    };
  }, [nav.gpu]);

  const sections: InfoSection[] = useMemo(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions();
    const offset = new Date().getTimezoneOffset();
    const brands = nav.userAgentData?.brands?.filter((b) => !/not.?a.?brand/i.test(b.brand)).map((b) => `${b.brand} ${b.version}`).join(", ");
    return [
      {
        title: "Browser",
        rows: [
          { label: "Browser", value: [ua.browser, ua.browserVersion].filter(Boolean).join(" ") || "Unknown" },
          { label: "Engine", value: [ua.engine, ua.engineVersion].filter(Boolean).join(" ") || "Unknown" },
          { label: "Operating system", value: [ua.os, ua.osVersionName || ua.osVersion].filter(Boolean).join(" ") || "Unknown" },
          { label: "Device type", value: ua.platform || "Unknown" },
          ...(brands ? [{ label: "Client hints brands", value: brands }] : []),
          { label: "User agent", value: navigator.userAgent },
        ],
      },
      {
        title: "Screen and window",
        rows: [
          { label: "Screen size", value: `${screen.width} × ${screen.height} CSS px (${aspectRatio(screen.width, screen.height)})` },
          { label: "Available screen", value: `${screen.availWidth} × ${screen.availHeight}` },
          { label: "Device pixel ratio", value: String(Math.round(live.dpr * 100) / 100) },
          { label: "Physical pixels", value: `${Math.round(screen.width * live.dpr)} × ${Math.round(screen.height * live.dpr)}` },
          { label: "Viewport", value: `${live.vw} × ${live.vh}` },
          { label: "Colour depth", value: `${screen.colorDepth}-bit` },
          { label: "Orientation", value: live.orientation },
        ],
      },
      {
        title: "Language and time",
        rows: [
          { label: "Language", value: navigator.language },
          { label: "Languages", value: (navigator.languages ?? []).join(", ") || navigator.language },
          { label: "Time zone", value: tz.timeZone || "Unknown" },
          { label: "UTC offset", value: utcOffsetLabel(offset) },
          { label: "Locale format", value: `${tz.locale} · ${new Date().toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}` },
        ],
      },
      {
        title: "Device and network",
        rows: [
          { label: "CPU threads", value: navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : "Unknown" },
          { label: "Device memory", value: nav.deviceMemory ? `${nav.deviceMemory} GB or more (rounded)` : "Not exposed" },
          { label: "Touch points", value: String(navigator.maxTouchPoints ?? 0) },
          { label: "Pointer", value: mq("(pointer: coarse)") ? "Coarse (touch)" : mq("(pointer: fine)") ? "Fine (mouse/trackpad)" : "None" },
          { label: "Online", value: yesNo(live.online) },
          ...(nav.connection?.effectiveType ? [{ label: "Connection", value: `${nav.connection.effectiveType}${nav.connection.downlink ? `, ~${nav.connection.downlink} Mbps` : ""}${nav.connection.saveData ? ", Data Saver on" : ""}` }] : []),
          ...(gl.renderer ? [{ label: "GPU (WebGL)", value: gl.renderer }] : []),
        ],
      },
      {
        title: "Privacy and preferences",
        rows: [
          { label: "Cookies enabled", value: yesNo(navigator.cookieEnabled) },
          { label: "Do Not Track", value: navigator.doNotTrack === "1" ? "On" : navigator.doNotTrack === "0" ? "Off" : "Not set" },
          { label: "Global Privacy Control", value: nav.globalPrivacyControl === undefined ? "Not supported" : nav.globalPrivacyControl ? "On" : "Off" },
          { label: "Colour scheme", value: live.dark ? "Dark" : "Light" },
          { label: "Reduced motion", value: mq("(prefers-reduced-motion: reduce)") ? "Reduce" : "No preference" },
          { label: "Contrast", value: mq("(prefers-contrast: more)") ? "More" : mq("(prefers-contrast: less)") ? "Less" : "No preference" },
        ],
      },
      {
        title: "Features",
        rows: [
          { label: "WebGPU", value: gpu },
          { label: "WebAssembly", value: yesNo(typeof WebAssembly === "object") },
          { label: "WebGL", value: yesNo(gl.webgl) },
          { label: "WebGL 2", value: yesNo(gl.webgl2) },
          { label: "Service Worker", value: yesNo("serviceWorker" in navigator) },
          { label: "Web Workers", value: yesNo(typeof Worker !== "undefined") },
          { label: "IndexedDB", value: yesNo(typeof indexedDB !== "undefined") },
          { label: "localStorage", value: yesNo(storageWorks()) },
          { label: "Clipboard API", value: yesNo(!!navigator.clipboard) },
          { label: "WebRTC", value: yesNo(typeof RTCPeerConnection !== "undefined") },
          { label: "Web Share", value: yesNo(typeof navigator.share === "function") },
          { label: "Notifications", value: typeof Notification !== "undefined" ? `Yes (${Notification.permission})` : "No" },
          { label: "Secure context", value: yesNo(window.isSecureContext) },
        ],
      },
    ];
  }, [live, gpu, gl, ua, nav]);

  const report = () => reportText(sections, `Browser information (${new Date().toISOString()})`);

  return (
    <div className="w-full space-y-3 text-left">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-stretch">
        <ResultHero label="Your browser" value={summarizeUa(ua)} sub={`Viewport ${live.vw} × ${live.vh} · ${Intl.DateTimeFormat().resolvedOptions().timeZone ?? ""}`} />
        <div className="flex flex-row flex-wrap items-center gap-2 rounded-xl border-2 border-ink bg-white p-3 shadow-chunky-sm md:flex-col md:items-stretch md:justify-center">
          <CopyButton text={report} label="Copy report" />
          <DownloadButton data={report} fileName="browser-info.txt" label="Download .txt" />
        </div>
      </div>

      <div className="kp-scroll grid gap-3 md:grid-cols-2 lg:max-h-[calc(100dvh-340px)] lg:grid-cols-3 lg:overflow-y-auto lg:pr-1">
        {sections.map((s) => (
          <Panel key={s.title} title={s.title} bodyClassName="p-0">
            <dl className="divide-y divide-ink/10 text-[12.5px]">
              {s.rows.map((r) => {
                const feature = s.title === "Features";
                const ok = /^Yes/.test(r.value);
                return (
                  <div key={r.label} className="flex items-start justify-between gap-3 px-3 py-1.5">
                    <dt className="shrink-0 text-ink-muted">{r.label}</dt>
                    <dd
                      className={cn(
                        "min-w-0 break-words text-right font-mono font-semibold text-ink",
                        r.label === "User agent" && "text-[11px] font-normal",
                        feature && "rounded px-1.5 text-[11.5px]",
                        feature && (ok ? "bg-mint-soft" : r.value === "Checking…" ? "bg-cream" : "bg-coral-soft")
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
        Read from your browser on this page only; nothing is sent anywhere. Paste any other user agent string into the{" "}
        <Link href="/user-agent-parser" className="font-bold underline">
          User Agent Parser
        </Link>
        .
      </p>
    </div>
  );
}
