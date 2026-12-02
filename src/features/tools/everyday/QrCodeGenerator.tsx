"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Crosshair, ImagePlus, Trash2 } from "lucide-react";
import { Checkbox, ColorInput, Field, Notice, RangeInput, Select, TextArea, TextInput } from "@/features/tools/core/ui";
import { SegmentedControl } from "@/features/pdf/components/shared/SegmentedControl";
import { Chip, CopyButton, DownloadButton, Panel } from "@/features/tools/kit/ui";
import { cn } from "@/lib/utils";
import {
  contrastRatio,
  emailPayload,
  eventPayload,
  geoPayload,
  normaliseUrl,
  phonePayload,
  qrSvg,
  smsPayload,
  upiPayload,
  vcardPayload,
  whatsappPayload,
  wifiPayload,
  type VCardInput,
} from "./qr-core";

type Kind = "url" | "text" | "wifi" | "vcard" | "email" | "sms" | "phone" | "whatsapp" | "location" | "upi" | "event";

const KINDS: { id: Kind; label: string }[] = [
  { id: "url", label: "URL" },
  { id: "text", label: "Text" },
  { id: "wifi", label: "Wi-Fi" },
  { id: "vcard", label: "Contact" },
  { id: "upi", label: "UPI payment" },
  { id: "email", label: "Email" },
  { id: "sms", label: "SMS" },
  { id: "phone", label: "Phone" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "location", label: "Location" },
  { id: "event", label: "Event" },
];

type Ecc = "L" | "M" | "Q" | "H";

const EMPTY_CARD: VCardInput = { firstName: "", lastName: "", org: "", title: "", phone: "", mobile: "", email: "", website: "", street: "", city: "", region: "", postcode: "", country: "", note: "" };

type Form = {
  url: string;
  text: string;
  wifi: { ssid: string; password: string; security: "WPA" | "WEP" | "nopass"; hidden: boolean };
  vcard: VCardInput;
  email: { to: string; subject: string; body: string };
  sms: { number: string; message: string };
  phone: string;
  whatsapp: { number: string; message: string };
  location: { lat: string; lng: string; label: string };
  upi: { vpa: string; name: string; amount: string; note: string };
  event: { title: string; location: string; start: string; end: string; allDay: boolean; description: string };
};

const INITIAL: Form = {
  url: "https://kissthepdf.com",
  text: "",
  wifi: { ssid: "", password: "", security: "WPA", hidden: false },
  vcard: EMPTY_CARD,
  email: { to: "", subject: "", body: "" },
  sms: { number: "", message: "" },
  phone: "",
  whatsapp: { number: "", message: "" },
  location: { lat: "", lng: "", label: "" },
  upi: { vpa: "", name: "", amount: "", note: "" },
  event: { title: "", location: "", start: "", end: "", allDay: false, description: "" },
};

function payloadFor(kind: Kind, f: Form): string {
  switch (kind) {
    case "url":
      return normaliseUrl(f.url);
    case "text":
      if (!f.text) throw new Error("Type the text to encode.");
      return f.text;
    case "wifi":
      return wifiPayload(f.wifi);
    case "vcard":
      return vcardPayload(f.vcard);
    case "email":
      return emailPayload(f.email.to, f.email.subject, f.email.body);
    case "sms":
      return smsPayload(f.sms.number, f.sms.message);
    case "phone":
      return phonePayload(f.phone);
    case "whatsapp":
      return whatsappPayload(f.whatsapp.number, f.whatsapp.message);
    case "location":
      if (!f.location.lat || !f.location.lng) throw new Error("Enter a latitude and longitude, or use your current location.");
      return geoPayload(Number(f.location.lat), Number(f.location.lng), f.location.label.trim() || undefined);
    case "upi":
      return upiPayload(f.upi);
    case "event":
      return eventPayload(f.event);
  }
}

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Wraps the QR svg with an optional caption underneath. */
function compose(inner: string, modules: number, caption: string, fg: string, bg: string): string {
  if (!caption.trim()) return inner;
  const capH = Math.max(5, modules * 0.16);
  const total = modules;
  const body = inner.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  const bgRect = bg === "transparent" ? "" : `<rect width="${total}" height="${total + capH}" fill="${bg}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total + capH}">${bgRect}<svg x="0" y="0" width="${total}" height="${total}" viewBox="0 0 ${total} ${total}">${body}</svg><text x="${total / 2}" y="${total + capH * 0.45}" text-anchor="middle" dominant-baseline="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${capH * 0.62}" fill="${fg}">${escapeXml(caption.trim())}</text></svg>`;
}

async function svgToPng(svg: string, width: number): Promise<Blob> {
  const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
  const ratio = m ? Number(m[2]) / Number(m[1]) : 1;
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = Math.round(width * ratio);
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Couldn't create the PNG."))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** QR code generator for links, Wi-Fi, contacts, UPI payments and more, with colours, logo and PNG/SVG export. */
export default function QrCodeGenerator({ type = "url" }: { type?: string }) {
  const [kind, setKind] = useState<Kind>(KINDS.some((k) => k.id === type) ? (type as Kind) : "url");
  const [form, setForm] = useState<Form>(INITIAL);
  const [fg, setFg] = useState("#111111");
  const [bg, setBg] = useState("#ffffff");
  const [transparent, setTransparent] = useState(false);
  const [ecc, setEcc] = useState<Ecc>("M");
  const [margin, setMargin] = useState(4);
  const [size, setSize] = useState(1024);
  const [shape, setShape] = useState<"square" | "rounded" | "dots">("square");
  const [caption, setCaption] = useState("");
  const [logo, setLogo] = useState<{ href: string; aspect: number; name: string } | null>(null);
  const [logoSize, setLogoSize] = useState(22);
  const [geoError, setGeoError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const patch = <K extends "wifi" | "vcard" | "email" | "sms" | "whatsapp" | "location" | "upi" | "event">(k: K, p: Partial<Form[K]>) =>
    setForm((f) => ({ ...f, [k]: { ...f[k], ...p } }));

  const effectiveEcc: Ecc = logo ? "H" : ecc;

  const result = useMemo(() => {
    try {
      const payload = payloadFor(kind, form);
      const qr = QRCode.create(payload, { errorCorrectionLevel: effectiveEcc });
      const n = qr.modules.size;
      const light = transparent ? "transparent" : bg;
      const inner = qrSvg(n, (r, c) => !!qr.modules.get(r, c), { dark: fg, light, margin, shape, logoFraction: logo ? logoSize / 100 : 0 }, logo ?? undefined);
      const svg = compose(inner, n + margin * 2, caption, fg, light);
      return { payload, svg, version: qr.version, modules: n, error: null as string | null };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return { payload: "", svg: "", version: 0, modules: 0, error: /too big|Bad data|amount of data/i.test(msg) ? "That is too much data for one QR code. Shorten the text or lower the error correction." : msg };
    }
  }, [kind, form, effectiveEcc, fg, bg, transparent, margin, shape, logo, logoSize, caption]);

  // Keep the last good code visible while the user is mid-edit.
  const [lastGood, setLastGood] = useState(result);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- remembering the last valid render
    if (!result.error) setLastGood(result);
  }, [result]);
  const shown = result.error ? lastGood : result;
  const ratio = transparent ? 21 : contrastRatio(fg, bg);
  const darkOnLight = transparent || contrastRatio(fg, "#000000") < contrastRatio(bg, "#000000");

  const fileBase = `qr-${kind}`;

  const onLogo = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const href = String(reader.result);
      const img = new Image();
      img.onload = () => setLogo({ href, aspect: img.naturalWidth / img.naturalHeight || 1, name: file.name });
      img.src = href;
    };
    reader.readAsDataURL(file);
  };

  const useMyLocation = () => {
    setGeoError(null);
    if (!navigator.geolocation) return setGeoError("Your browser can't share its location. Type the coordinates instead.");
    navigator.geolocation.getCurrentPosition(
      (p) => patch("location", { lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) }),
      () => setGeoError("Location permission was denied or unavailable. Type the coordinates instead."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const input = (id: string, label: string, value: string, onChange: (v: string) => void, opts: { placeholder?: string; type?: string; hint?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"] } = {}) => (
    <Field label={label} htmlFor={id} hint={opts.hint}>
      <TextInput id={id} type={opts.type ?? "text"} value={value} placeholder={opts.placeholder} inputMode={opts.inputMode} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="kp-scroll min-w-0 space-y-4 lg:max-h-[calc(100dvh-170px)] lg:overflow-auto lg:pr-1">
        <Panel title="Content">
          <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="QR code type">
            {KINDS.map((k) => (
              <Chip key={k.id} active={kind === k.id} onClick={() => setKind(k.id)}>
                {k.label}
              </Chip>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {kind === "url" && <div className="sm:col-span-2">{input("qr-url", "Website address", form.url, (v) => set("url", v), { placeholder: "https://example.com", type: "url", hint: "https:// is added if you leave it out." })}</div>}
            {kind === "text" && (
              <div className="sm:col-span-2">
                <Field label="Text" htmlFor="qr-text" hint={`${form.text.length} characters`}>
                  <TextArea id="qr-text" rows={5} value={form.text} onChange={(e) => set("text", e.target.value)} placeholder="Any text: a note, a code, a serial number…" />
                </Field>
              </div>
            )}
            {kind === "wifi" && (
              <>
                {input("qr-ssid", "Network name (SSID)", form.wifi.ssid, (v) => patch("wifi", { ssid: v }), { placeholder: "Home WiFi" })}
                {form.wifi.security !== "nopass" && input("qr-pass", "Password", form.wifi.password, (v) => patch("wifi", { password: v }))}
                <Field label="Security" htmlFor="qr-sec">
                  <Select
                    id="qr-sec"
                    value={form.wifi.security}
                    onChange={(v) => patch("wifi", { security: v })}
                    options={[
                      { value: "WPA", label: "WPA / WPA2 / WPA3" },
                      { value: "WEP", label: "WEP (old)" },
                      { value: "nopass", label: "No password" },
                    ]}
                  />
                </Field>
                <div className="flex items-end pb-2">
                  <Checkbox id="qr-hidden" label="Hidden network" checked={form.wifi.hidden} onChange={(v) => patch("wifi", { hidden: v })} />
                </div>
              </>
            )}
            {kind === "vcard" && (
              <>
                {input("qr-fn", "First name", form.vcard.firstName, (v) => patch("vcard", { firstName: v }))}
                {input("qr-ln", "Last name", form.vcard.lastName, (v) => patch("vcard", { lastName: v }))}
                {input("qr-mob", "Mobile", form.vcard.mobile, (v) => patch("vcard", { mobile: v }), { type: "tel", placeholder: "+91 98123 45678" })}
                {input("qr-tel", "Work phone", form.vcard.phone, (v) => patch("vcard", { phone: v }), { type: "tel" })}
                {input("qr-em", "Email", form.vcard.email, (v) => patch("vcard", { email: v }), { type: "email" })}
                {input("qr-web", "Website", form.vcard.website, (v) => patch("vcard", { website: v }), { type: "url" })}
                {input("qr-org", "Company", form.vcard.org, (v) => patch("vcard", { org: v }))}
                {input("qr-title", "Job title", form.vcard.title, (v) => patch("vcard", { title: v }))}
                <div className="sm:col-span-2">{input("qr-street", "Street address", form.vcard.street, (v) => patch("vcard", { street: v }))}</div>
                {input("qr-city", "City", form.vcard.city, (v) => patch("vcard", { city: v }))}
                {input("qr-region", "State / region", form.vcard.region, (v) => patch("vcard", { region: v }))}
                {input("qr-pc", "Postcode / PIN", form.vcard.postcode, (v) => patch("vcard", { postcode: v }))}
                {input("qr-country", "Country", form.vcard.country, (v) => patch("vcard", { country: v }))}
              </>
            )}
            {kind === "email" && (
              <>
                {input("qr-to", "Send to", form.email.to, (v) => patch("email", { to: v }), { type: "email", placeholder: "hello@example.com" })}
                {input("qr-sub", "Subject", form.email.subject, (v) => patch("email", { subject: v }))}
                <div className="sm:col-span-2">
                  <Field label="Message" htmlFor="qr-body">
                    <TextArea id="qr-body" rows={3} value={form.email.body} onChange={(e) => patch("email", { body: e.target.value })} />
                  </Field>
                </div>
              </>
            )}
            {kind === "sms" && (
              <>
                {input("qr-smsn", "Phone number", form.sms.number, (v) => patch("sms", { number: v }), { type: "tel", placeholder: "+919812345678" })}
                <div className="sm:col-span-2">
                  <Field label="Message" htmlFor="qr-smsm">
                    <TextArea id="qr-smsm" rows={3} value={form.sms.message} onChange={(e) => patch("sms", { message: e.target.value })} />
                  </Field>
                </div>
              </>
            )}
            {kind === "phone" && input("qr-phone", "Phone number", form.phone, (v) => set("phone", v), { type: "tel", placeholder: "+1 555 010 0199", hint: "Include the country code so it works from abroad." })}
            {kind === "whatsapp" && (
              <>
                {input("qr-wa", "WhatsApp number", form.whatsapp.number, (v) => patch("whatsapp", { number: v }), { type: "tel", placeholder: "919812345678", hint: "Country code first, no + or spaces needed." })}
                <div className="sm:col-span-2">
                  <Field label="Pre-filled message (optional)" htmlFor="qr-wam">
                    <TextArea id="qr-wam" rows={2} value={form.whatsapp.message} onChange={(e) => patch("whatsapp", { message: e.target.value })} />
                  </Field>
                </div>
              </>
            )}
            {kind === "location" && (
              <>
                {input("qr-lat", "Latitude", form.location.lat, (v) => patch("location", { lat: v }), { inputMode: "decimal", placeholder: "28.6139" })}
                {input("qr-lng", "Longitude", form.location.lng, (v) => patch("location", { lng: v }), { inputMode: "decimal", placeholder: "77.2090" })}
                {input("qr-place", "Place name (optional)", form.location.label, (v) => patch("location", { label: v }))}
                <div className="flex items-end">
                  <button type="button" onClick={useMyLocation} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-3 py-2 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
                    <Crosshair size={14} /> Use my location
                  </button>
                </div>
                {geoError && (
                  <div className="sm:col-span-2">
                    <Notice tone="warning">{geoError}</Notice>
                  </div>
                )}
              </>
            )}
            {kind === "upi" && (
              <>
                {input("qr-vpa", "UPI ID (VPA)", form.upi.vpa, (v) => patch("upi", { vpa: v }), { placeholder: "yourname@okhdfcbank" })}
                {input("qr-pn", "Payee name", form.upi.name, (v) => patch("upi", { name: v }), { placeholder: "As on your bank account" })}
                {input("qr-am", "Amount in ₹ (optional)", form.upi.amount, (v) => patch("upi", { amount: v }), { inputMode: "decimal", placeholder: "Leave empty to let the payer enter it" })}
                {input("qr-tn", "Note (optional)", form.upi.note, (v) => patch("upi", { note: v }), { placeholder: "Invoice 1042" })}
                <div className="sm:col-span-2">
                  <Notice>
                    Works with Google Pay, PhonePe, Paytm, BHIM and every UPI app. Money goes straight to the UPI ID you type; this page never sees it. Scan your
                    code and pay ₹1 to yourself before printing it.
                  </Notice>
                </div>
              </>
            )}
            {kind === "event" && (
              <>
                <div className="sm:col-span-2">{input("qr-ev", "Event title", form.event.title, (v) => patch("event", { title: v }))}</div>
                <Field label={form.event.allDay ? "Start date" : "Starts"} htmlFor="qr-evs">
                  <TextInput id="qr-evs" type={form.event.allDay ? "date" : "datetime-local"} value={form.event.allDay ? form.event.start.slice(0, 10) : form.event.start} onChange={(e) => patch("event", { start: e.target.value })} className="font-mono" />
                </Field>
                <Field label={form.event.allDay ? "End date" : "Ends"} htmlFor="qr-eve">
                  <TextInput id="qr-eve" type={form.event.allDay ? "date" : "datetime-local"} value={form.event.allDay ? form.event.end.slice(0, 10) : form.event.end} onChange={(e) => patch("event", { end: e.target.value })} className="font-mono" />
                </Field>
                {input("qr-evl", "Location", form.event.location, (v) => patch("event", { location: v }))}
                <div className="flex items-end pb-2">
                  <Checkbox id="qr-allday" label="All-day event" checked={form.event.allDay} onChange={(v) => patch("event", { allDay: v })} />
                </div>
                <div className="sm:col-span-2">
                  <Field label="Description" htmlFor="qr-evd">
                    <TextArea id="qr-evd" rows={2} value={form.event.description} onChange={(e) => patch("event", { description: e.target.value })} />
                  </Field>
                </div>
              </>
            )}
          </div>
        </Panel>

        <Panel title="Style">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Foreground" htmlFor="qr-fg">
              <ColorInput id="qr-fg" value={fg} onChange={setFg} />
            </Field>
            <div className="space-y-1.5">
              <Field label="Background" htmlFor="qr-bg">
                <ColorInput id="qr-bg" value={bg} onChange={setBg} />
              </Field>
              <Checkbox id="qr-transp" label="Transparent" checked={transparent} onChange={setTransparent} />
            </div>
            <SegmentedControl
              label="Error correction"
              size="sm"
              value={effectiveEcc}
              onChange={(v) => setEcc(v)}
              options={[
                { value: "L", label: "L 7%" },
                { value: "M", label: "M 15%" },
                { value: "Q", label: "Q 25%" },
                { value: "H", label: "H 30%" },
              ]}
            />
            <SegmentedControl
              label="Module shape"
              size="sm"
              value={shape}
              onChange={setShape}
              options={[
                { value: "square", label: "Square" },
                { value: "rounded", label: "Rounded" },
                { value: "dots", label: "Dots" },
              ]}
            />
            <Field label="Quiet zone (margin)" htmlFor="qr-margin" hint="4 modules is the standard; less may not scan.">
              <RangeInput id="qr-margin" min={0} max={10} value={margin} onChange={setMargin} />
            </Field>
            <Field label="PNG size" htmlFor="qr-size">
              <RangeInput id="qr-size" min={256} max={4096} step={64} value={size} onChange={setSize} format={(v) => `${v}px`} />
            </Field>
            <Field label="Caption under the code" htmlFor="qr-cap">
              <TextInput id="qr-cap" value={caption} maxLength={40} placeholder="e.g. Scan to pay" onChange={(e) => setCaption(e.target.value)} />
            </Field>
            <div className="space-y-1.5">
              <span className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">Centre logo</span>
              {logo ? (
                <div className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
                  <img src={logo.href} alt="" className="h-9 w-9 rounded border-2 border-ink object-contain" />
                  <span className="min-w-0 flex-1 truncate text-xs text-ink-soft">{logo.name}</span>
                  <button type="button" aria-label="Remove logo" onClick={() => setLogo(null)} className="rounded p-1.5 text-ink hover:bg-coral-soft">
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-3 py-2 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
                  <ImagePlus size={14} /> Add logo
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" className="sr-only" tabIndex={-1} onChange={(e) => { onLogo(e.target.files?.[0]); e.target.value = ""; }} />
            </div>
            {logo && (
              <Field label="Logo size" htmlFor="qr-logosize" hint="Error correction is set to H so the code still scans.">
                <RangeInput id="qr-logosize" min={12} max={30} value={logoSize} onChange={setLogoSize} format={(v) => `${v}%`} />
              </Field>
            )}
          </div>
        </Panel>
      </div>

      <div className="min-w-0 space-y-3">
        <Panel
          title={shown.version ? `Preview · version ${shown.version} · ${shown.modules}×${shown.modules}` : "Preview"}
          actions={shown.payload ? <CopyButton text={shown.payload} label="Copy data" /> : undefined}
        >
          <div className={cn("mx-auto flex aspect-square w-full max-w-[340px] items-center justify-center rounded-lg", transparent && "kp-checker")}>
            {shown.svg ? (
              <div className={cn("w-full transition-opacity [&>svg]:h-auto [&>svg]:w-full", result.error && "opacity-30")} role="img" aria-label="QR code preview" dangerouslySetInnerHTML={{ __html: shown.svg }} />
            ) : (
              <p className="px-6 text-center text-sm text-ink-muted">Fill in the details and your QR code appears here.</p>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <DownloadButton primary data={() => svgToPng(shown.svg, size)} fileName={`${fileBase}.png`} label="PNG" className={cn(!shown.svg && "pointer-events-none opacity-40")} />
            <DownloadButton primary data={() => shown.svg} fileName={`${fileBase}.svg`} mime="image/svg+xml" label="SVG" className={cn("bg-white !text-ink", !shown.svg && "pointer-events-none opacity-40")} />
          </div>
        </Panel>
        {result.error && <Notice tone="warning">{result.error}</Notice>}
        {!result.error && ratio < 3 && <Notice tone="warning">The two colours are too similar ({ratio.toFixed(1)}:1). Many scanners need strong contrast; aim for at least 4:1.</Notice>}
        {!result.error && !darkOnLight && <Notice tone="warning">Light code on a dark background (inverted) does not scan on some older phones. Test it before printing.</Notice>}
        {shown.payload && (
          <details className="rounded-xl border-2 border-ink bg-white p-3 text-xs shadow-chunky-sm">
            <summary className="cursor-pointer font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink">Encoded data</summary>
            <pre className="kp-scroll mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-all font-mono text-[11.5px] text-ink-soft">{shown.payload}</pre>
          </details>
        )}
        <p className="text-xs text-ink-soft">
          Codes are static: they never expire and don&apos;t pass through any redirect service. Need the code inside a document?{" "}
          <Link href="/add-qr-code" className="font-bold text-violet underline">
            Add a QR code to a PDF
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
