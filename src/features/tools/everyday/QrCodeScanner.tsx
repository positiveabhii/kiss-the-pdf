"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "@/i18n/link";
import jsQR from "jsqr";
import { Camera, CameraOff, ExternalLink, Eye, EyeOff, ImageUp } from "lucide-react";
import { Notice, Select } from "@/features/tools/core/ui";
import { FileDropZone } from "@/features/tools/core/FileDropZone";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { parseQrPayload, type ParsedQr } from "./qr-core";
import { ActionButton } from "./shared";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

/** Decodes a QR code from image pixels, trying a couple of scales (tiny codes in huge photos are easier when downscaled). */
function decodeImage(img: CanvasImageSource, w: number, h: number): string | null {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  for (const max of [1200, 2400, 700]) {
    const scale = Math.min(1, max / Math.max(w, h));
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const r = jsQR(data.data, data.width, data.height, { inversionAttempts: "attemptBoth" });
    if (r?.data) return r.data;
  }
  return null;
}

const KIND_LABEL: Record<ParsedQr["kind"], string> = {
  url: msg("Link"),
  wifi: msg("Wi-Fi network"),
  contact: msg("Contact card"),
  email: msg("Email"),
  sms: msg("Text message"),
  phone: msg("Phone number"),
  geo: msg("Location"),
  upi: msg("UPI payment"),
  event: msg("Calendar event"),
  text: msg("Text"),
};

function Row({ k, v, secret }: { k: string; v?: string; secret?: boolean }) {
  const t = useT();
  const [show, setShow] = useState(!secret);
  if (!v) return null;
  return (
    <div className="group flex items-center gap-2 border-b border-ink/10 py-1.5 last:border-0">
      <span className="w-24 shrink-0 font-mono text-[10.5px] font-bold uppercase tracking-wide text-ink-muted">{t(k)}</span>
      <span className="min-w-0 flex-1 break-all text-sm text-ink">{show ? v : "•".repeat(Math.min(v.length, 16))}</span>
      {secret && (
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? t("Hide") : t("Show")} className="rounded p-1 text-ink-muted hover:text-ink">
          {show ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
      )}
      <CopyButton text={v} size="icon" label={t("Copy {label}", { label: t(k) })} />
    </div>
  );
}

function linkButton(href: string, label: string) {
  return (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-violet px-3 py-1.5 text-xs font-bold text-white shadow-chunky-sm">
      <ExternalLink size={13} /> {label}
    </a>
  );
}

function Result({ raw }: { raw: string }) {
  const t = useT();
  const t = useT();
  const p = parseQrPayload(raw);
  return (
    <Panel title={t("Found: {kind}", { kind: t(KIND_LABEL[p.kind]) })} actions={<CopyButton text={raw} label={msg("Copy raw")} />}>
      <div className="space-y-3">
        {p.kind === "url" && (
          <>
            <p className="break-all font-mono text-sm text-ink">{p.url}</p>
            <Notice tone="warning">{t("Check the address before opening it: QR codes are a common way to hide phishing links.")}</Notice>
            <div className="flex gap-2">{linkButton(p.url, t("Open link"))}</div>
          </>
        )}
        {p.kind === "wifi" && (
          <>
            <div>
              <Row k={msg("Network")} v={p.ssid} />
              <Row k={msg("Password")} v={p.password} secret />
              <Row k={msg("Security")} v={p.security === "nopass" ? t("Open (no password)") : p.security} />
              {p.hidden && <Row k={msg("Hidden")} v={t("Yes")} />}
            </div>
            <p className="text-xs text-ink-soft">{t("Browsers can't join Wi-Fi networks. Copy the password, or scan the code with your phone's camera app to join directly.")}</p>
          </>
        )}
        {p.kind === "contact" && (
          <>
            <div>
              <Row k={msg("Name")} v={p.name} />
              <Row k={msg("Company")} v={p.org} />
              <Row k={msg("Title")} v={p.title} />
              {p.phones.map((x, i) => <Row key={`t${i}`} k={msg("Phone")} v={x} />)}
              {p.emails.map((x, i) => <Row key={`e${i}`} k={msg("Email")} v={x} />)}
              {p.urls.map((x, i) => <Row key={`u${i}`} k={msg("Website")} v={x} />)}
              <Row k={msg("Address")} v={p.address} />
            </div>
            <DownloadButton primary data={p.vcard} fileName={`${p.name.replace(/[^\w -]/g, "").trim() || "contact"}.vcf`} mime="text/vcard;charset=utf-8" label={msg("Save contact (.vcf)")} />
          </>
        )}
        {p.kind === "email" && (
          <>
            <div>
              <Row k={msg("To")} v={p.to} />
              <Row k={msg("Subject")} v={p.subject} />
              <Row k={msg("Message")} v={p.body} />
            </div>
            <div className="flex gap-2">{linkButton(p.href, t("Write email"))}</div>
          </>
        )}
        {p.kind === "sms" && (
          <>
            <div>
              <Row k={msg("Number")} v={p.number} />
              <Row k={msg("Message")} v={p.message} />
            </div>
            <div className="flex gap-2">{linkButton(p.href, t("Open in Messages"))}</div>
          </>
        )}
        {p.kind === "phone" && (
          <>
            <Row k={msg("Number")} v={p.number} />
            <div className="flex gap-2">{linkButton(p.href, t("Call"))}</div>
          </>
        )}
        {p.kind === "geo" && (
          <>
            <Row k={msg("Latitude")} v={String(p.lat)} />
            <Row k={msg("Longitude")} v={String(p.lng)} />
            <div className="flex flex-wrap gap-2">
              {linkButton(`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=16/${p.lat}/${p.lng}`, "OpenStreetMap")}
              {linkButton(`https://www.google.com/maps?q=${p.lat},${p.lng}`, "Google Maps")}
            </div>
          </>
        )}
        {p.kind === "upi" && (
          <>
            <div>
              <Row k={msg("Pay to")} v={p.vpa} />
              <Row k={msg("Name")} v={p.name} />
              <Row k={msg("Amount")} v={p.amount ? `₹${p.amount}` : undefined} />
              <Row k={msg("Note")} v={p.note} />
            </div>
            <p className="text-xs text-ink-soft">{t("Check the name matches who you mean to pay. The button opens your UPI app on a phone.")}</p>
            <div className="flex gap-2">{linkButton(p.href, t("Pay with UPI app"))}</div>
          </>
        )}
        {p.kind === "event" && (
          <>
            <div>
              <Row k={msg("Event")} v={p.title} />
              <Row k={msg("Starts")} v={p.start} />
              <Row k={msg("Ends")} v={p.end} />
              <Row k={msg("Location")} v={p.location} />
            </div>
            <DownloadButton primary data={p.ics} fileName="event.ics" mime="text/calendar;charset=utf-8" label={msg("Add to calendar (.ics)")} />
          </>
        )}
        {p.kind === "text" && <p className="kp-scroll max-h-48 overflow-auto whitespace-pre-wrap break-words font-mono text-sm text-ink">{p.text}</p>}
      </div>
    </Panel>
  );
}

/** Scan QR codes from an image, a pasted screenshot or the camera, entirely on the device. */
export default function QrCodeScanner() {
  const t = useT();
  const [mode, setMode] = useState<"image" | "camera">("image");
  const [result, setResult] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [cams, setCams] = useState<MediaDeviceInfo[]>([]);
  const [camId, setCamId] = useState("");
  const [camOn, setCamOn] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const raf = useRef(0);

  const readFile = useCallback(async (file: File) => {
    setStatus(null);
    setResult(null);
    if (!file.type.startsWith("image/")) return setStatus(msg("That isn't an image. Use a PNG, JPG, WebP or GIF screenshot or photo of the code."));
    try {
      const bmp = await createImageBitmap(file);
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(file);
      });
      const text = decodeImage(bmp, bmp.width, bmp.height);
      bmp.close();
      if (text) setResult(text);
      else setStatus(msg("No QR code found. Crop closer to the code, make sure it is in focus and the whole square (with its white border) is visible."));
    } catch {
      setStatus(msg("Couldn't open that image. Try saving it as PNG or JPG first."));
    }
  }, []);

  // Paste an image from the clipboard anywhere on the page.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const f = Array.from(e.clipboardData?.files ?? []).find((x) => x.type.startsWith("image/"));
      if (f) {
        e.preventDefault();
        setMode("image");
        void readFile(f);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [readFile]);

  const stopCamera = useCallback(() => {
    cancelAnimationFrame(raf.current);
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    setCamOn(false);
  }, []);

  const startCamera = useCallback(
    async (deviceId?: string) => {
      stopCamera();
      setResult(null);
      setStatus(null);
      if (!navigator.mediaDevices?.getUserMedia) return setStatus(msg("This browser can't use the camera here. Camera access needs HTTPS and a supported browser; upload a photo instead."));
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: "environment" } }, audio: false });
        stream.current = s;
        const v = video.current!;
        v.srcObject = s;
        await v.play();
        setCamOn(true);
        const devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "videoinput");
        setCams(devices);
        setCamId(s.getVideoTracks()[0]?.getSettings().deviceId ?? "");
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
        let last = 0;
        const loop = (time: number) => {
          raf.current = requestAnimationFrame(loop);
          if (time - last < 120 || v.readyState < 2) return;
          last = time;
          const scale = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
          canvas.width = Math.round(v.videoWidth * scale);
          canvas.height = Math.round(v.videoHeight * scale);
          ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const r = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
          if (r?.data) {
            setResult(r.data);
            navigator.vibrate?.(80);
            stopCamera();
          }
        };
        raf.current = requestAnimationFrame(loop);
      } catch (e) {
        const name = e instanceof DOMException ? e.name : "";
        setStatus(name === "NotAllowedError" ? msg("Camera permission was denied. Allow camera access in your browser's site settings, or upload a photo instead.") : name === "NotFoundError" ? msg("No camera found. Upload a photo or screenshot instead.") : msg("Couldn't start the camera. Close other apps using it and try again."));
      }
    },
    [stopCamera]
  );

  useEffect(() => stopCamera, [stopCamera]);

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-3">
        <SegmentedControl
          size="sm"
          value={mode}
          onChange={(m) => {
            if (m === "image") stopCamera();
            setMode(m);
          }}
          options={[
            { value: "image", label: msg("Image or screenshot"), icon: <ImageUp size={14} /> },
            { value: "camera", label: msg("Camera"), icon: <Camera size={14} /> },
          ]}
        />
        {mode === "image" ? (
          <>
            <FileDropZone accept="image/*" onFiles={(f) => f[0] && void readFile(f[0])} title={msg("Drop an image with a QR code")} subtitle={msg("or click to choose, or paste a screenshot (Ctrl/⌘ + V)")} formatsLabel={msg("PNG, JPG, WebP, GIF")} compact />
            {preview && (
              <div className="flex justify-center rounded-xl border-2 border-ink bg-white p-2 shadow-chunky-sm">
                {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                <img src={preview} alt={t("The image you scanned")} className="max-h-56 object-contain" />
              </div>
            )}
          </>
        ) : (
          <div className="space-y-2">
            <div className="relative overflow-hidden rounded-xl border-2 border-ink bg-ink shadow-chunky-sm">
              <video ref={video} playsInline muted className="aspect-[4/3] w-full object-cover" aria-label={t("Camera preview")} />
              {camOn && <div className="pointer-events-none absolute inset-[18%] rounded-2xl border-4 border-white/80 shadow-[0_0_0_999px_rgba(0,0,0,0.25)]" aria-hidden="true" />}
              {!camOn && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <ActionButton onClick={() => void startCamera()}>
                    <Camera size={16} /> {result ? t("Scan another") : t("Start camera")}
                  </ActionButton>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {camOn && (
                <ActionButton onClick={stopCamera} tone="white">
                  <CameraOff size={16} />{" "}{t("Stop")}
                </ActionButton>
              )}
              {cams.length > 1 && (
                <Select
                  id="qs-cam"
                  value={camId}
                  onChange={(id) => {
                    setCamId(id);
                    void startCamera(id);
                  }}
                  options={cams.map((c, i) => ({ value: c.deviceId, label: c.label || t("Camera {number}", { number: i + 1 }) }))}
                />
              )}
            </div>
            <p className="text-[11px] text-ink-muted">{t("Frames are decoded on your device and never recorded or sent anywhere.")}</p>
          </div>
        )}
      </div>

      <div className="min-w-0 space-y-3" aria-live="polite">
        {status && <Notice tone="warning">{t(status)}</Notice>}
        {result ? (
          <Result raw={result} />
        ) : (
          !status && (
            <div className="flex h-48 items-center justify-center rounded-xl border-2 border-dashed border-ink/40 px-6 text-center text-sm text-ink-muted">
              {t("The decoded content appears here, with buttons to open links, save contacts, copy Wi-Fi passwords and more.")}
            </div>
          )
        )}
        <p className="text-xs text-ink-soft">
          {rich(t("Need to make one? Use the <a>QR Code Generator</a>."), {
            a: (c) => (
              <Link href="/qr-code-generator" className="font-bold text-violet underline">
                {c}
              </Link>
            ),
          })}
        </p>
      </div>
    </div>
  );
}
