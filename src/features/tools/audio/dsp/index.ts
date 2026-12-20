/** Public API of the pure-TypeScript audio DSP library (no DOM / Web Audio; safe in workers). */
export * from "./types";
export { FFT, RealFFT, hann, besselI0, kaiserAt, sinc, nextPow2 } from "./fft";
export {
  applyBiquad,
  applyEq,
  biquadCoefficients,
  biquadMagnitudeDb,
  createBiquadState,
  eqMagnitudeDb,
  type BiquadCoefficients,
  type BiquadType,
  type EqBand,
} from "./biquad";
export {
  channelWeight,
  createLoudnessMeter,
  kWeighting,
  measureLoudness,
  type KWeighting,
  type LoudnessMeter,
  type LoudnessResult,
} from "./loudness";
export { compress, compressorCurve, expandGate, timeCoef, type CompressorOptions, type GateOptions } from "./dynamics";
export { createLimiter, limit, type LimiterOptions, type StreamingLimiter } from "./limiter";
export {
  autoNoiseProfile,
  denoise,
  denoiseFftSize,
  learnNoiseProfile,
  type DenoiseOptions,
  type NoiseProfile,
} from "./denoise";
export { deEss, type DeEssOptions } from "./deesser";
export { detectSilences, trimSilenceEdges, type SampleRange, type SilenceOptions } from "./silence";
export { changeSpeed, resample, timeStretch, varispeed, type SpeedOptions } from "./stretch";
export { applyGain, gainForLoudness, gainForPeak, peakDb, rmsDb, type LoudnessGain } from "./normalize";
export {
  generateImpulseResponse,
  REVERB_PRESETS,
  type ReverbParams,
  type ReverbPreset,
  type ReverbPresetId,
} from "./reverb";
export {
  spectrogramColor,
  spectrogramColumns,
  SPECTROGRAM_LUT,
  type SpectrogramData,
  type SpectrogramOptions,
} from "./spectrogram";
export { computeStats, type AudioStats } from "./analysis";
