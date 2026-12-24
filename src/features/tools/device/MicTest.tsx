"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { Notice, PrimaryButton, SecondaryButton } from "@/features/tools/core/ui";
import { Panel, StatGrid } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export default function MicTest() {
  const t = useT();
  const [active, setActive] = useState(false);
  const [levelPct, setLevelPct] = useState(0);
  const [peakPct, setPeakPct] = useState(0);
  const [sampleRate, setSampleRate] = useState<number | null>(null);
  const [deviceLabel, setDeviceLabel] = useState<string>(msg("Default Microphone"));
  const [error, setError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);

  const stopMic = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    void audioCtxRef.current?.close();
    audioCtxRef.current = null;
    setActive(false);
    setLevelPct(0);
  };

  useEffect(() => () => stopMic(), []);

  const startMic = async () => {
    setError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(msg("Microphone API is unavailable in this browser context."));
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const track = stream.getAudioTracks()[0];
      if (track) setDeviceLabel(track.label || msg("Active Microphone"));

      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      setSampleRate(ctx.sampleRate);

      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);

      const data = new Uint8Array(analyser.fftSize);
      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / data.length);
        const pct = Math.min(100, Math.round(rms * 260));
        setLevelPct(pct);
        setPeakPct((p) => Math.max(p, pct));
        rafRef.current = requestAnimationFrame(tick);
      };
      setActive(true);
      setPeakPct(0);
      rafRef.current = requestAnimationFrame(tick);
    } catch (e) {
      setError(e instanceof Error ? e.message : msg("Microphone permission denied or unavailable."));
      stopMic();
    }
  };

  return (
    <div className="space-y-4">
      <Panel
        title={msg("Microphone audio check")}
        actions={
          active ? (
            <SecondaryButton onClick={stopMic}>
              <MicOff size={14} /> {t("Stop Mic")}
            </SecondaryButton>
          ) : (
            <PrimaryButton onClick={() => void startMic()}>
              <Mic size={14} /> {t("Start Microphone Test")}
            </PrimaryButton>
          )
        }
      >
        <div className="space-y-4">
          <div className="h-8 w-full overflow-hidden rounded-lg border-2 border-ink bg-cream">
            <div
              style={{ width: `${levelPct}%` }}
              className="h-full bg-mint transition-[width] duration-75"
            />
          </div>
          <StatGrid
            columns={3}
            items={[
              { label: msg("Input device"), value: t(deviceLabel) },
              { label: msg("Live / Peak level"), value: `${levelPct}% / ${peakPct}%` },
              { label: msg("Sample rate"), value: sampleRate ? `${(sampleRate / 1000).toFixed(1)} kHz` : "—" },
            ]}
          />
          {error && <Notice tone="warning">{t(error)}</Notice>}
          <Notice tone="info">{t("Audio is processed locally in memory for the volume meter and never recorded or transmitted.")}</Notice>
        </div>
      </Panel>
    </div>
  );
}
