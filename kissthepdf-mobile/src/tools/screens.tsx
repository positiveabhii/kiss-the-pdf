import type { ComponentType } from "react";
import type { PortedId } from "@/registry/status";

/**
 * Tool id → screen. Screens are required lazily so a tool's code only runs
 * when it is opened. The Record type makes TypeScript fail if a ported id
 * has no screen (or a screen exists for an id that isn't marked ported).
 */
export type ScreenDef = { load: () => ComponentType; fullScreen?: boolean };

const s = (load: () => ComponentType, fullScreen = false): ScreenDef => ({ load, fullScreen });

export const SCREENS: Partial<Record<PortedId, ScreenDef>> = {
};
