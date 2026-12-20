/**
 * Honest memory limits. Decoded audio is float32: 4 bytes × channels × sample
 * rate × seconds (≈ 1.38 GB for one hour of 48 kHz stereo). Browsers don't
 * report free memory, so the budget is a conservative share of the device's
 * RAM where the browser tells us (Chrome's navigator.deviceMemory, capped at
 * 8 GB by the browser), else a fixed default for phones and computers.
 */

export const BYTES_PER_SAMPLE = 4;

export function decodedBytes(durationSec: number, sampleRate: number, channelCount: number): number {
  return Math.ceil(durationSec * sampleRate) * channelCount * BYTES_PER_SAMPLE;
}

export interface DeviceHints {
  deviceMemoryGb?: number;
  mobile: boolean;
}

export function deviceHints(): DeviceHints {
  if (typeof navigator === "undefined") return { mobile: false };
  const nav = navigator as Navigator & { deviceMemory?: number; userAgentData?: { mobile?: boolean } };
  const mobile = nav.userAgentData?.mobile ?? /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent);
  return { deviceMemoryGb: typeof nav.deviceMemory === "number" ? nav.deviceMemory : undefined, mobile };
}

/** Bytes of decoded audio a project may hold on this device. */
export function memoryBudget(h: DeviceHints = deviceHints()): number {
  const MB = 1024 * 1024;
  if (h.deviceMemoryGb) {
    const share = h.mobile ? 0.15 : 0.25;
    return Math.round(Math.min(h.mobile ? 768 : 2048, Math.max(256, h.deviceMemoryGb * 1024 * share)) * MB);
  }
  return (h.mobile ? 450 : 1536) * MB;
}

/** Minutes of audio that fit in `bytes` at this rate and channel count. */
export function minutesThatFit(bytes: number, sampleRate: number, channelCount: number): number {
  return bytes / (sampleRate * channelCount * BYTES_PER_SAMPLE * 60);
}

/**
 * A conservative guess at how long a compressed file plays, for the check
 * made before decoding when the header doesn't say: assume a low bitrate so
 * the guess errs on the long side.
 */
export function guessDurationSec(fileBytes: number, kind: "audio" | "video" | "wav", wavBytesPerSec?: number): number {
  if (kind === "wav") return fileBytes / Math.max(1, wavBytesPerSec ?? 176400);
  if (kind === "video") return (fileBytes * 8) / 1_000_000; // ≥ 1 Mbit/s video
  return (fileBytes * 8) / 64_000; // ≥ 64 kbit/s audio
}

export interface MemoryCheck {
  ok: boolean;
  needBytes: number;
  budgetBytes: number;
  usedBytes: number;
  message?: string;
}

const fmt = (b: number) => (b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(1)} GB` : `${Math.round(b / 1024 ** 2)} MB`);

/**
 * Whether a file fits: reading it needs its own size once, decoding needs the
 * decoded size. `usedBytes` is what the project already holds.
 */
export function checkFits(o: { fileBytes: number; durationSec: number; sampleRate: number; channelCount: number; usedBytes: number; budgetBytes?: number; mobile?: boolean; name: string }): MemoryCheck {
  const budget = o.budgetBytes ?? memoryBudget();
  const need = decodedBytes(o.durationSec, o.sampleRate, o.channelCount) + o.fileBytes;
  const ok = o.usedBytes + need <= budget;
  const room = Math.max(0, budget - o.usedBytes);
  return {
    ok,
    needBytes: need,
    budgetBytes: budget,
    usedBytes: o.usedBytes,
    message: ok
      ? undefined
      : `“${o.name}” needs about ${fmt(need)} of memory once opened (${Math.round(o.durationSec / 60)} min of audio at ${o.sampleRate / 1000} kHz, ${o.channelCount === 1 ? "mono" : "stereo"}), and about ${fmt(room)} is left on this ${o.mobile ? "phone" : "device"} for audio here (limit ${fmt(budget)}). Try a shorter file, cut it into parts first, or use a computer with more memory.`,
  };
}
