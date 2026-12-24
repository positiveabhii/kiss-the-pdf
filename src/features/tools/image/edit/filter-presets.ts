/**
 * One-click filters for the Photo Editor. Each is a set of slider values on
 * top of the neutral settings, so after picking one every slider still shows
 * (and can change) exactly what it does.
 */

import { NEUTRAL, type Adjustments } from "./adjust-core";
import { msg } from "@/i18n/msg";

export type FilterPreset = { id: string; name: string; adjust: Partial<Adjustments> };

export const FILTER_PRESETS: FilterPreset[] = [
  { id: "vivid", name: msg("Vivid"), adjust: { saturation: 35, contrast: 12 } },
  { id: "pop", name: msg("Pop"), adjust: { saturation: 60, contrast: 25, sharpen: 20 } },
  { id: "warm", name: msg("Warm"), adjust: { warmth: 35, saturation: 8 } },
  { id: "golden", name: msg("Golden hour"), adjust: { warmth: 50, saturation: 15, brightness: 5, vignette: 20 } },
  { id: "cool", name: msg("Cool"), adjust: { warmth: -35, saturation: -5 } },
  { id: "arctic", name: msg("Arctic"), adjust: { warmth: -50, brightness: 8, saturation: -15, contrast: 8 } },
  { id: "bright", name: msg("Bright"), adjust: { exposure: 0.4, brightness: 5 } },
  { id: "high-key", name: msg("High key"), adjust: { exposure: 0.6, contrast: -20, saturation: -10 } },
  { id: "moody", name: msg("Moody"), adjust: { exposure: -0.3, contrast: 20, saturation: -25, vignette: 45 } },
  { id: "dramatic", name: msg("Dramatic"), adjust: { contrast: 50, saturation: 10, vignette: 50, sharpen: 25 } },
  { id: "fade", name: msg("Faded"), adjust: { contrast: -28, brightness: 10, saturation: -22 } },
  { id: "matte", name: msg("Matte"), adjust: { contrast: -18, brightness: 4, saturation: -10, warmth: 6 } },
  { id: "soft", name: msg("Soft"), adjust: { contrast: -12, brightness: 6, blur: 1 } },
  { id: "crisp", name: msg("Crisp"), adjust: { sharpen: 55, contrast: 10 } },
  { id: "muted", name: msg("Muted"), adjust: { saturation: -45, contrast: -5 } },
  { id: "bw", name: msg("Black and white"), adjust: { grayscale: 100, contrast: 10 } },
  { id: "noir", name: msg("Noir"), adjust: { grayscale: 100, contrast: 45, brightness: -8, vignette: 40 } },
  { id: "silver", name: msg("Silver"), adjust: { grayscale: 100, contrast: -10, brightness: 10 } },
  { id: "sepia", name: msg("Sepia"), adjust: { sepia: 100 } },
  { id: "vintage", name: msg("Vintage"), adjust: { sepia: 45, contrast: -10, saturation: -15, vignette: 35, warmth: 10 } },
  { id: "retro", name: msg("Retro"), adjust: { hue: 12, sepia: 30, saturation: 20, contrast: 10 } },
  { id: "cross", name: msg("Cross process"), adjust: { hue: -20, contrast: 20, saturation: 25, warmth: -10 } },
  { id: "lomo", name: msg("Lomo"), adjust: { saturation: 40, contrast: 35, vignette: 70 } },
  { id: "rose", name: msg("Rose"), adjust: { hue: -12, warmth: 22, saturation: 10, brightness: 4 } },
  { id: "negative", name: msg("Negative"), adjust: { invert: 100 } },
];

export const PRESET_BY_ID = new Map(FILTER_PRESETS.map((p) => [p.id, p]));

export const presetAdjustments = (p: FilterPreset): Adjustments => ({ ...NEUTRAL, ...p.adjust });

/** Starting points for the preset pages (/black-and-white-image, /blur-image…). */
export const START_ADJUSTMENTS: Record<string, Partial<Adjustments>> = {
  bw: { grayscale: 100, contrast: 10 },
  blur: { blur: 8 },
  sharpen: { sharpen: 50 },
  invert: { invert: 100 },
};
