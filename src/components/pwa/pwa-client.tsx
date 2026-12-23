"use client";

import { useEffect, useRef, useState } from "react";
import { RefreshCw, WifiOff, X } from "lucide-react";
import { useOnline } from "@/hooks/use-online";
import { useT } from "@/i18n/client";

const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

/**
 * Registers the service worker (production only) and renders the two global
 * PWA notices: "Update available" and the offline pill. Renders nothing while
 * online and up to date, and does nothing at all in development.
 */
export function PwaClient() {
  const online = useOnline();
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [reloading, setReloading] = useState(false);
  const reloadRequested = useRef(false);
  const t = useT();

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const container = navigator.serviceWorker;
    let registration: ServiceWorkerRegistration | undefined;
    let lastCheck = Date.now();
    let reloaded = false;

    // A new worker is "waiting" only if an older one still controls the page;
    // on a first visit there is nothing to update from.
    const offer = (worker: ServiceWorker) => {
      if (container.controller) {
        setWaiting(worker);
        setDismissed(false);
      }
    };
    const track = (worker: ServiceWorker) => {
      worker.addEventListener("statechange", () => {
        if (worker.state === "installed") offer(worker);
      });
    };

    const onControllerChange = () => {
      // Reload once, and only in the tab where the user asked for the update:
      // another tab may hold unsaved work.
      if (reloadRequested.current && !reloaded) {
        reloaded = true;
        window.location.reload();
      } else {
        setWaiting(null);
      }
    };

    const onVisible = () => {
      if (document.visibilityState !== "visible" || !registration) return;
      if (Date.now() - lastCheck < UPDATE_CHECK_INTERVAL_MS) return;
      lastCheck = Date.now();
      registration.update().catch(() => undefined);
    };

    const register = async () => {
      try {
        registration = await container.register("/sw.js", { scope: "/", updateViaCache: "none" });
      } catch {
        return; // The site works exactly as before without a service worker.
      }
      if (registration.waiting) offer(registration.waiting);
      if (registration.installing) track(registration.installing);
      registration.addEventListener("updatefound", () => {
        if (registration?.installing) track(registration.installing);
      });

      // This page and its files were loaded before the worker took control:
      // hand them over so the page works offline without a second visit.
      const ready = await container.ready;
      const loaded = performance.getEntriesByType("resource").map((entry) => entry.name);
      ready.active?.postMessage({ type: "CACHE_URLS", urls: [window.location.pathname, ...loaded] });
    };

    container.addEventListener("controllerchange", onControllerChange);
    document.addEventListener("visibilitychange", onVisible);
    if (document.readyState === "complete") void register();
    else window.addEventListener("load", register, { once: true });

    return () => {
      container.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("load", register);
    };
  }, []);

  const applyUpdate = () => {
    if (!waiting) return;
    reloadRequested.current = true;
    setReloading(true);
    waiting.postMessage({ type: "SKIP_WAITING" });
  };

  const showUpdate = waiting !== null && !dismissed;
  if (online && !showUpdate) return null;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-start gap-2 sm:inset-x-auto sm:left-4">
      {showUpdate && (
        <div role="status" className="pointer-events-auto flex items-center gap-2.5 rounded-xl border-2 border-ink bg-white py-2 pl-3 pr-2 text-ink shadow-chunky">
          <span className="font-display text-[13px] font-bold">{t("Update available")}</span>
          <button
            type="button"
            onClick={applyUpdate}
            disabled={reloading}
            className="flex h-9 items-center gap-1.5 rounded-lg border-2 border-ink bg-violet px-3 font-display text-[13px] font-bold text-white shadow-chunky-sm transition-transform hover:-translate-x-px hover:-translate-y-px focus:outline-none focus-visible:ring-4 focus-visible:ring-lilac disabled:opacity-60"
          >
            <RefreshCw size={14} className={reloading ? "animate-spin" : undefined} aria-hidden="true" />
            {t("Reload")}
          </button>
          <button type="button" onClick={() => setDismissed(true)} className="rounded-md p-1 text-ink-muted hover:text-ink" aria-label={t("Dismiss update notice")}>
            <X size={16} />
          </button>
        </div>
      )}
      {!online && (
        <div role="status" className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-lg border-2 border-ink bg-butter px-3 font-display text-[12px] font-bold text-ink shadow-chunky-sm">
          <WifiOff size={13} aria-hidden="true" />
          <span>{t("Offline: saved tools still work")}</span>
        </div>
      )}
    </div>
  );
}
