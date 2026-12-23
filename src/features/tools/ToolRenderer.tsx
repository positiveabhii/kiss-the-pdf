"use client";

import {
  Component,
  createElement,
  Suspense,
  use,
  useSyncExternalStore,
  type ComponentType,
  type ReactNode,
} from "react";
import { Loader2 } from "lucide-react";

import { getToolLoader } from "./registry";
import { useT } from "@/i18n/client";

/**
 * Mounts a tool's UI on the client only. Tools use browser APIs (canvas,
 * File, workers) at module scope, so they are never rendered on the server;
 * the tool page's SEO content stays server-rendered around this.
 */

// One load per tool per page session; `use()` suspends on it.
const loads = new Map<string, Promise<{ default: ComponentType }>>();

function loadTool(id: string): Promise<{ default: ComponentType }> {
  let p = loads.get(id);
  if (!p) {
    p = getToolLoader(id)!();
    loads.set(id, p);
  }
  return p;
}

type ToolProps = Record<string, string | number | boolean>;

function LoadedTool({ id, props }: { id: string; props?: ToolProps }) {
  const mod = use(loadTool(id));
  return createElement(mod.default as ComponentType<ToolProps>, props);
}

const noopSubscribe = () => () => {};

/** False during server render and hydration, true once running in the browser. */
function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

function Loading() {
  const t = useT();
  return (
    <div className="flex items-center justify-center py-16 text-slate-400">
      <Loader2 className="w-5 h-5 animate-spin" aria-label={t("Loading tool")} />
    </div>
  );
}

class ToolErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) return <ToolLoadError message={this.state.error.message} />;
    return this.props.children;
  }
}

function ToolLoadError({ message }: { message: string }) {
  const t = useT();
  return (
    <div className="p-4 bg-red-50 border border-red-200 rounded-md text-sm text-red-700 space-y-2">
      <p className="font-semibold">{t("This tool failed to load.")}</p>
      <p className="text-xs">{t(message)}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="text-xs font-semibold underline"
      >
        {t("Reload the page")}
      </button>
    </div>
  );
}

export function ToolRenderer({ toolId, toolProps }: { toolId: string; toolProps?: ToolProps }) {
  const isClient = useIsClient();
  const t = useT();

  if (!getToolLoader(toolId)) {
    return (
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-md text-center">
        <p className="text-sm font-medium text-slate-700">{t("This feature needs to be developed.")}</p>
      </div>
    );
  }
  if (!isClient) return <Loading />;
  return (
    <ToolErrorBoundary>
      <Suspense fallback={<Loading />}>
        <LoadedTool id={toolId} props={toolProps} />
      </Suspense>
    </ToolErrorBoundary>
  );
}
