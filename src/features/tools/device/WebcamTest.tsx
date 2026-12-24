"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Download } from "lucide-react";
import { Checkbox, Notice, PrimaryButton, SecondaryButton } from "@/features/tools/core/ui";
import { Panel, StatGrid, downloadFile } from "@/features/tools/kit/ui";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

export default function WebcamTest() {
  const t = useT();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [active, setActive] = useState(false);
  const [mirror, setMirror] = useState(true);
  const [label, setLabel] = useState<string>(msg("Camera inactive"));
  const [resolution, setResolution] = useState("—");
  const [error, setError] = useState<string | null>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
  };

  useEffect(() => () => stopCamera(), []);

  const startCamera = async () => {
    setError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(msg("Camera API is unavailable in this browser context."));
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      if (track) {
        setLabel(track.label || msg("Active Camera"));
        const s = track.getSettings();
        if (s.width && s.height) setResolution(`${s.width} × ${s.height}${s.frameRate ? ` @ ${Math.round(s.frameRate)} fps` : ""}`);
      }
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setActive(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : msg("Camera permission denied or no webcam found."));
      stopCamera();
    }
  };

  const capturePhoto = () => {
    const v = videoRef.current;
    if (!v || !active) return;
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth || 1280;
    canvas.height = v.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (mirror) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (blob) downloadFile(blob, "webcam-snapshot.png", "image/png");
    }, "image/png");
  };

  return (
    <div className="space-y-4">
      <Panel
        title={msg("Live webcam preview")}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Checkbox label={msg("Mirror")} checked={mirror} onChange={setMirror} />
            {active && (
              <SecondaryButton onClick={capturePhoto}>
                <Download size={14} /> {t("Snapshot PNG")}
              </SecondaryButton>
            )}
            {active ? (
              <SecondaryButton onClick={stopCamera}>
                <CameraOff size={14} /> {t("Stop Camera")}
              </SecondaryButton>
            ) : (
              <PrimaryButton onClick={() => void startCamera()}>
                <Camera size={14} /> {t("Start Webcam Test")}
              </PrimaryButton>
            )}
          </div>
        }
      >
        <div className="space-y-3">
          <div className="relative flex aspect-video max-h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border-2 border-ink bg-black">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full object-contain ${mirror ? "-scale-x-100" : ""} ${active ? "block" : "hidden"}`}
            />
            {!active && (
              <p className="px-4 text-center font-mono text-sm text-white/80">{t("Click Start Webcam Test to check video framing, focus, and resolution.")}</p>
            )}
          </div>
          {error && <Notice tone="warning">{t(error)}</Notice>}
          <StatGrid
            columns={2}
            items={[
              { label: msg("Camera device"), value: t(label) },
              { label: msg("Stream resolution"), value: resolution },
            ]}
          />
        </div>
      </Panel>
    </div>
  );
}
