import type { LoudnessResult } from "../dsp";
import type { SampleRange } from "../dsp/silence";
import type { ChainReport } from "../engine/fx-chain";
import type { ClipFx } from "../engine/types";

export type WorkerRequest =
  | { id: number; op: "process"; channels: Float32Array[]; sampleRate: number; fx: ClipFx }
  | { id: number; op: "loudness"; channels: Float32Array[]; sampleRate: number }
  | { id: number; op: "silences"; channels: Float32Array[]; sampleRate: number; thresholdDb: number; minSilenceSec: number; paddingSec: number }
  | { id: number; op: "cancel"; target: number };

export type WorkerResponse =
  | { id: number; ok: true; op: "process"; channels: Float32Array[]; report: ChainReport }
  | { id: number; ok: true; op: "loudness"; result: LoudnessResult }
  | { id: number; ok: true; op: "silences"; ranges: SampleRange[] }
  | { id: number; ok: false; error: string; cancelled?: boolean }
  | { id: number; progress: string; step: number };
