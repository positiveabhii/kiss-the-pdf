"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "@/i18n/link";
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
  smsPayload,
  upiPayload,
  vcardPayload,
  whatsappPayload,
  wifiPayload,
  type VCardInput,
} from "./qr-core";
import { TemplateGallery } from "@/features/tools/kit/templates/TemplateGallery";
import { EYE_BALLS, EYE_FRAMES, filledFrame, FRAME_STYLES, MODULE_SHAPES, styledQrSvg, weakEyes, type QrLook } from "./qr-styles";
import { QR_DESIGNS, type QrDesign } from "./qr-templates";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { rich } from "@/i18n/rich";

type Kind = "url" | "text" | "wifi" | "vcard" | "email" | "sms" | "phone" | "whatsapp" | "location" | "upi" | "event";

const KINDS: { id: Kind; label: string }[] = [
  { id: "url", label: "URL" },
  { id: "text", label: msg("Text") },
  { id: "wifi", label: msg("Wi-Fi") },
  { id: "vcard", label: msg("Contact") },
  { id: "upi", label: msg("UPI payment") },
  { id: "email", label: msg("Email") },
  { id: "sms", label: "SMS" },
  { id: "phone", label: msg("Phone") },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "location", label: msg("Location") },
  { id: "event", label: msg("Event") },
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
      if (!f.text) throw new Error(msg("Type the text to encode."));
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
      if (!f.location.lat || !f.location.lng) throw new Error(msg("Enter a latitude and longitude, or use your current location."));
      return geoPayload(Number(f.location.lat), Number(f.location.lng), f.location.label.trim() || undefined);
    case "upi":
      return upiPayload(f.upi);
    case "event":
      return eventPayload(f.event);
  }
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
    return await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error(msg("Couldn't create the PNG.")))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** QR code generator for links, Wi-Fi, contacts, UPI payments and more, with colours, logo and PNG/SVG export. */
export default function QrCodeGenerator({ type = "url" }: { type?: string }) {
  const t = useT();
  const [kind, setKind] = useState<Kind>(KINDS.some((k) => k.id === type) ? (type as Kind) : "url");
  const [form, setForm] = useState<Form>(INITIAL);
  const [look, setLook] = useState<QrLook>(QR_DESIGNS[0].look);
  const [designId, setDesignId] = useState<string>(QR_DESIGNS[0].id);
  const [transparent, setTransparent] = useState(false);
  const [ecc, setEcc] = useState<Ecc>("M");
  const [margin, setMargin] = useState(4);
  const [size, setSize] = useState(1024);
  const [logo, setLogo] = useState<{ href: string; aspect: number; name: string } | null>(null);
  const [logoSize, setLogoSize] = useState(22);
  const [geoError, setGeoError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));
  const patch = <K extends "wifi" | "vcard" | "email" | "sms" | "whatsapp" | "location" | "upi" | "event">(k: K, p: Partial<Form[K]>) =>
    setForm((f) => ({ ...f, [k]: { ...f[k], ...p } }));

  const effectiveEcc: Ecc = logo ? "H" : ecc;

  const setL = <K extends keyof QrLook>(k: K, v: QrLook[K]) => setLook((l) => ({ ...l, [k]: v }));
  // A design only changes the look; the data, logo, error correction and size stay.
  const applyDesign = (d: QrDesign) => {
    setLook(d.look);
    setDesignId(d.id);
    setTransparent(false);
  };

  const encoded = useMemo(() => {
    try {
      const payload = payloadFor(kind, form);
      const qr = QRCode.create(payload, { errorCorrectionLevel: effectiveEcc });
      const n = qr.modules.size;
      return { payload, n, get: (r: number, c: number) => !!qr.modules.get(r, c), version: qr.version, error: null as string | null };
    } catch (e) {
      const detail = e instanceof Error ? e.message : String(e);
      return { payload: "", n: 0, get: () => false, version: 0, error: /too big|Bad data|amount of data/i.test(detail) ? msg("That is too much data for one QR code. Shorten the text or lower the error correction.") : detail };
    }
  }, [kind, form, effectiveEcc]);

  const result = useMemo(() => {
    if (encoded.error) return { payload: "", svg: "", version: 0, modules: 0, error: encoded.error };
    const svg = styledQrSvg(encoded.n, encoded.get, look, { margin, transparent, logoFraction: logo ? logoSize / 100 : 0, logo: logo ?? undefined, idPrefix: "qr-main" });
    return { payload: encoded.payload, svg, version: encoded.version, modules: encoded.n, error: null as string | null };
  }, [encoded, look, transparent, margin, logo, logoSize]);

  // Gallery thumbnails draw the visitor's own code in every design (cheap: one path per layer).
  const thumbs = useMemo(() => {
    const src = encoded.error ? { n: 21, get: () => false } : encoded;
    const map = new Map<string, string>();
    if (!src.n) return map;
    for (const d of QR_DESIGNS) map.set(d.id, styledQrSvg(src.n, src.get, d.look, { margin: 3, idPrefix: `qrt-${d.id}` }));
    return map;
  }, [encoded]);

  // Keep the last good code visible while the user is mid-edit.
  const [lastGood, setLastGood] = useState(result);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- remembering the last valid render
    if (!result.error) setLastGood(result);
  }, [result]);
  const shown = result.error ? lastGood : result;
  const ratio = transparent ? 21 : Math.min(contrastRatio(look.dark, look.light), look.dark2 ? contrastRatio(look.dark2, look.light) : 21, look.eye ? contrastRatio(look.eye, look.light) : 21);
  const darkOnLight = transparent || contrastRatio(look.dark, "#000000") < contrastRatio(look.light, "#000000");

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
    if (!navigator.geolocation) return setGeoError(msg("Your browser can't share its location. Type the coordinates instead."));
    navigator.geolocation.getCurrentPosition(
      (p) => patch("location", { lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) }),
      () => setGeoError(msg("Location permission was denied or unavailable. Type the coordinates instead.")),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const input = (id: string, label: string, value: string, onChange: (v: string) => void, opts: { placeholder?: string; type?: string; hint?: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"] } = {}) => (
    <Field label={label} htmlFor={id} hint={opts.hint}>
      <TextInput id={id} type={opts.type ?? "text"} value={value} placeholder={opts.placeholder && t(opts.placeholder)} inputMode={opts.inputMode} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );

  return (
    <div className="grid w-full gap-4 text-left lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
      <div className="kp-scroll min-w-0 space-y-4 lg:max-h-[calc(100dvh-170px)] lg:overflow-auto lg:pr-1">
        <Panel title={msg("Content")}>
          <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label={t("QR code type")}>
            {KINDS.map((k) => (
              <Chip key={k.id} active={kind === k.id} onClick={() => setKind(k.id)}>
                {t(k.label)}
              </Chip>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {kind === "url" && <div className="sm:col-span-2">{input("qr-url", msg("Website address"), form.url, (v) => set("url", v), { placeholder: "https://example.com", type: "url", hint: msg("https:// is added if you leave it out.") })}</div>}
            {kind === "text" && (
              <div className="sm:col-span-2">
                <Field label={msg("Text")} htmlFor="qr-text" hint={t("{count} characters", { count: form.text.length })}>
                  <TextArea id="qr-text" rows={5} value={form.text} onChange={(e) => set("text", e.target.value)} placeholder={t("Any text: a note, a code, a serial number…")} />
                </Field>
              </div>
            )}
            {kind === "wifi" && (
              <>
                {input("qr-ssid", msg("Network name (SSID)"), form.wifi.ssid, (v) => patch("wifi", { ssid: v }), { placeholder: msg("Home WiFi") })}
                {form.wifi.security !== "nopass" && input("qr-pass", msg("Password"), form.wifi.password, (v) => patch("wifi", { password: v }))}
                <Field label={msg("Security")} htmlFor="qr-sec">
                  <Select
                    id="qr-sec"
                    value={form.wifi.security}
                    onChange={(v) => patch("wifi", { security: v })}
                    options={[
                      { value: "WPA", label: msg("WPA / WPA2 / WPA3") },
                      { value: "WEP", label: msg("WEP (old)") },
                      { value: "nopass", label: msg("No password") },
                    ]}
                  />
                </Field>
                <div className="flex items-end pb-2">
                  <Checkbox id="qr-hidden" label={msg("Hidden network")} checked={form.wifi.hidden} onChange={(v) => patch("wifi", { hidden: v })} />
                </div>
              </>
            )}
            {kind === "vcard" && (
              <>
                {input("qr-fn", msg("First name"), form.vcard.firstName, (v) => patch("vcard", { firstName: v }))}
                {input("qr-ln", msg("Last name"), form.vcard.lastName, (v) => patch("vcard", { lastName: v }))}
                {input("qr-mob", msg("Mobile"), form.vcard.mobile, (v) => patch("vcard", { mobile: v }), { type: "tel", placeholder: "+91 98123 45678" })}
                {input("qr-tel", msg("Work phone"), form.vcard.phone, (v) => patch("vcard", { phone: v }), { type: "tel" })}
                {input("qr-em", msg("Email"), form.vcard.email, (v) => patch("vcard", { email: v }), { type: "email" })}
                {input("qr-web", msg("Website"), form.vcard.website, (v) => patch("vcard", { website: v }), { type: "url" })}
                {input("qr-org", msg("Company"), form.vcard.org, (v) => patch("vcard", { org: v }))}
                {input("qr-title", msg("Job title"), form.vcard.title, (v) => patch("vcard", { title: v }))}
                <div className="sm:col-span-2">{input("qr-street", msg("Street address"), form.vcard.street, (v) => patch("vcard", { street: v }))}</div>
                {input("qr-city", msg("City"), form.vcard.city, (v) => patch("vcard", { city: v }))}
                {input("qr-region", msg("State / region"), form.vcard.region, (v) => patch("vcard", { region: v }))}
                {input("qr-pc", msg("Postcode / PIN"), form.vcard.postcode, (v) => patch("vcard", { postcode: v }))}
                {input("qr-country", msg("Country"), form.vcard.country, (v) => patch("vcard", { country: v }))}
              </>
            )}
            {kind === "email" && (
              <>
                {input("qr-to", msg("Send to"), form.email.to, (v) => patch("email", { to: v }), { type: "email", placeholder: "hello@example.com" })}
                {input("qr-sub", msg("Subject"), form.email.subject, (v) => patch("email", { subject: v }))}
                <div className="sm:col-span-2">
                  <Field label={msg("Message")} htmlFor="qr-body">
                    <TextArea id="qr-body" rows={3} value={form.email.body} onChange={(e) => patch("email", { body: e.target.value })} />
                  </Field>
                </div>
              </>
            )}
            {kind === "sms" && (
              <>
                {input("qr-smsn", msg("Phone number"), form.sms.number, (v) => patch("sms", { number: v }), { type: "tel", placeholder: "+919812345678" })}
                <div className="sm:col-span-2">
                  <Field label={msg("Message")} htmlFor="qr-smsm">
                    <TextArea id="qr-smsm" rows={3} value={form.sms.message} onChange={(e) => patch("sms", { message: e.target.value })} />
                  </Field>
                </div>
              </>
            )}
            {kind === "phone" && input("qr-phone", msg("Phone number"), form.phone, (v) => set("phone", v), { type: "tel", placeholder: "+1 555 010 0199", hint: msg("Include the country code so it works from abroad.") })}
            {kind === "whatsapp" && (
              <>
                {input("qr-wa", msg("WhatsApp number"), form.whatsapp.number, (v) => patch("whatsapp", { number: v }), { type: "tel", placeholder: "919812345678", hint: msg("Country code first, no + or spaces needed.") })}
                <div className="sm:col-span-2">
                  <Field label={msg("Pre-filled message (optional)")} htmlFor="qr-wam">
                    <TextArea id="qr-wam" rows={2} value={form.whatsapp.message} onChange={(e) => patch("whatsapp", { message: e.target.value })} />
                  </Field>
                </div>
              </>
            )}
            {kind === "location" && (
              <>
                {input("qr-lat", msg("Latitude"), form.location.lat, (v) => patch("location", { lat: v }), { inputMode: "decimal", placeholder: "28.6139" })}
                {input("qr-lng", msg("Longitude"), form.location.lng, (v) => patch("location", { lng: v }), { inputMode: "decimal", placeholder: "77.2090" })}
                {input("qr-place", msg("Place name (optional)"), form.location.label, (v) => patch("location", { label: v }))}
                <div className="flex items-end">
                  <button type="button" onClick={useMyLocation} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-3 py-2 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
                    <Crosshair size={14} />{" "}{t("Use my location")}
                  </button>
                </div>
                {geoError && (
                  <div className="sm:col-span-2">
                    <Notice tone="warning">{t(geoError)}</Notice>
                  </div>
                )}
              </>
            )}
            {kind === "upi" && (
              <>
                {input("qr-vpa", msg("UPI ID (VPA)"), form.upi.vpa, (v) => patch("upi", { vpa: v }), { placeholder: "yourname@okhdfcbank" })}
                {input("qr-pn", msg("Payee name"), form.upi.name, (v) => patch("upi", { name: v }), { placeholder: msg("As on your bank account") })}
                {input("qr-am", msg("Amount in ₹ (optional)"), form.upi.amount, (v) => patch("upi", { amount: v }), { inputMode: "decimal", placeholder: msg("Leave empty to let the payer enter it") })}
                {input("qr-tn", msg("Note (optional)"), form.upi.note, (v) => patch("upi", { note: v }), { placeholder: msg("Invoice 1042") })}
                <div className="sm:col-span-2">
                  <Notice>
                    {t("Works with Google Pay, PhonePe, Paytm, BHIM and every UPI app. Money goes straight to the UPI ID you type; this page never sees it. Scan your code and pay ₹1 to yourself before printing it.")}
                  </Notice>
                </div>
              </>
            )}
            {kind === "event" && (
              <>
                <div className="sm:col-span-2">{input("qr-ev", msg("Event title"), form.event.title, (v) => patch("event", { title: v }))}</div>
                <Field label={form.event.allDay ? msg("Start date") : msg("Starts")} htmlFor="qr-evs">
                  <TextInput id="qr-evs" type={form.event.allDay ? "date" : "datetime-local"} value={form.event.allDay ? form.event.start.slice(0, 10) : form.event.start} onChange={(e) => patch("event", { start: e.target.value })} className="font-mono" />
                </Field>
                <Field label={form.event.allDay ? msg("End date") : msg("Ends")} htmlFor="qr-eve">
                  <TextInput id="qr-eve" type={form.event.allDay ? "date" : "datetime-local"} value={form.event.allDay ? form.event.end.slice(0, 10) : form.event.end} onChange={(e) => patch("event", { end: e.target.value })} className="font-mono" />
                </Field>
                {input("qr-evl", msg("Location"), form.event.location, (v) => patch("event", { location: v }))}
                <div className="flex items-end pb-2">
                  <Checkbox id="qr-allday" label={msg("All-day event")} checked={form.event.allDay} onChange={(v) => patch("event", { allDay: v })} />
                </div>
                <div className="sm:col-span-2">
                  <Field label={msg("Description")} htmlFor="qr-evd">
                    <TextArea id="qr-evd" rows={2} value={form.event.description} onChange={(e) => patch("event", { description: e.target.value })} />
                  </Field>
                </div>
              </>
            )}
          </div>
        </Panel>

        <Panel title={msg("Designs")}>
          <TemplateGallery
            title={msg("QR designs")}
            templates={QR_DESIGNS}
            selectedId={designId}
            onSelect={applyDesign}
            columns="grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
            previewClassName="aspect-square p-2"
            renderPreview={(t) => <div className="flex h-full w-full items-center justify-center [&>svg]:max-h-full [&>svg]:max-w-full" aria-hidden="true" dangerouslySetInnerHTML={{ __html: thumbs.get(t.id) ?? "" }} />}
          />
          <p className="mt-3 text-[11px] text-ink-muted">{t("Designs change only the look. Your data, logo and error correction stay as they are, and every design keeps dark modules on a light background so it scans.")}</p>
        </Panel>

        <Panel title={msg("Style")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={msg("Module shape")} htmlFor="qr-mod">
              <Select id="qr-mod" value={look.module} onChange={(v) => setL("module", v)} options={MODULE_SHAPES} />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label={msg("Eye frame")} htmlFor="qr-eyef">
                <Select id="qr-eyef" value={look.eyeFrame} onChange={(v) => setL("eyeFrame", v)} options={EYE_FRAMES} />
              </Field>
              <Field label={msg("Eye centre")} htmlFor="qr-eyeb">
                <Select id="qr-eyeb" value={look.eyeBall} onChange={(v) => setL("eyeBall", v)} options={EYE_BALLS} />
              </Field>
            </div>
            <div className="space-y-1.5">
              <Field label={msg("Code colour")} htmlFor="qr-fg">
                <ColorInput id="qr-fg" value={look.dark} onChange={(v) => setL("dark", v)} />
              </Field>
              <Checkbox id="qr-grad" label={msg("Gradient")} checked={!!look.dark2} onChange={(v) => setL("dark2", v ? "#5b3df5" : "")} />
              {look.dark2 && (
                <Field label={msg("Gradient end")} htmlFor="qr-fg2">
                  <ColorInput id="qr-fg2" value={look.dark2} onChange={(v) => setL("dark2", v)} />
                </Field>
              )}
            </div>
            <div className="space-y-1.5">
              <Field label={msg("Background")} htmlFor="qr-bg">
                <ColorInput id="qr-bg" value={look.light} onChange={(v) => setL("light", v)} />
              </Field>
              <Checkbox id="qr-transp" label={msg("Transparent")} checked={transparent} onChange={setTransparent} />
              <Checkbox id="qr-eyec" label={msg("Different eye colour")} checked={!!look.eye} onChange={(v) => setL("eye", v ? "#1d4ed8" : "")} />
              {look.eye && (
                <Field label={msg("Eye colour")} htmlFor="qr-eye">
                  <ColorInput id="qr-eye" value={look.eye} onChange={(v) => setL("eye", v)} />
                </Field>
              )}
            </div>
            <Field label={msg("Frame")} htmlFor="qr-frame">
              <Select id="qr-frame" value={look.frame} onChange={(v) => setL("frame", v)} options={FRAME_STYLES} />
            </Field>
            <Field label={msg("Caption")} htmlFor="qr-cap" hint={look.frame === "none" ? msg("Shown under the code.") : undefined}>
              <TextInput id="qr-cap" value={look.caption} maxLength={40} placeholder={t("e.g. SCAN TO PAY")} onChange={(e) => setL("caption", e.target.value)} />
            </Field>
            <Field label={filledFrame(look.frame) ? msg("Frame colour") : msg("Caption colour")} htmlFor="qr-framec">
              <ColorInput id="qr-framec" value={look.frameColor} onChange={(v) => setL("frameColor", v)} />
            </Field>
            {filledFrame(look.frame) && (
              <Field label={msg("Caption colour")} htmlFor="qr-framet">
                <ColorInput id="qr-framet" value={look.frameText} onChange={(v) => setL("frameText", v)} />
              </Field>
            )}
            <SegmentedControl
              label={msg("Error correction")}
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
            <Field label={msg("Quiet zone (margin)")} htmlFor="qr-margin" hint={msg("4 modules is the standard; less may not scan.")}>
              <RangeInput id="qr-margin" min={0} max={10} value={margin} onChange={setMargin} />
            </Field>
            <Field label={msg("PNG size")} htmlFor="qr-size">
              <RangeInput id="qr-size" min={256} max={4096} step={64} value={size} onChange={setSize} format={(v) => `${v}px`} />
            </Field>
            <div className="space-y-1.5">
              <span className="block font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink-soft">{t("Centre logo")}</span>
              {logo ? (
                <div className="flex items-center gap-2">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
                  <img src={logo.href} alt="" className="h-9 w-9 rounded border-2 border-ink object-contain" />
                  <span className="min-w-0 flex-1 truncate text-xs text-ink-soft">{logo.name}</span>
                  <button type="button" aria-label={t("Remove logo")} onClick={() => setLogo(null)} className="rounded p-1.5 text-ink hover:bg-coral-soft">
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-white px-3 py-2 text-xs font-bold text-ink shadow-chunky-sm hover:bg-butter-soft">
                  <ImagePlus size={14} />{" "}{t("Add logo")}
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" className="sr-only" tabIndex={-1} onChange={(e) => { onLogo(e.target.files?.[0]); e.target.value = ""; }} />
            </div>
            {logo && (
              <Field label={msg("Logo size")} htmlFor="qr-logosize" hint={msg("Error correction is set to H so the code still scans.")}>
                <RangeInput id="qr-logosize" min={12} max={30} value={logoSize} onChange={setLogoSize} format={(v) => `${v}%`} />
              </Field>
            )}
          </div>
        </Panel>
      </div>

      <div className="min-w-0 space-y-3">
        <Panel
          title={shown.version ? t("Preview · version {version} · {modules}×{modules}", { version: String(shown.version), modules: String(shown.modules) }) : msg("Preview")}
          actions={shown.payload ? <CopyButton text={shown.payload} label={msg("Copy data")} /> : undefined}
        >
          <div className={cn("mx-auto flex min-h-[240px] w-full max-w-[340px] items-center justify-center rounded-lg", transparent && "kp-checker")}>
            {shown.svg ? (
              <div className={cn("w-full transition-opacity [&>svg]:mx-auto [&>svg]:block [&>svg]:h-auto [&>svg]:max-h-[min(400px,48dvh)] [&>svg]:w-full", result.error && "opacity-30")} role="img" aria-label={t("QR code preview")} dangerouslySetInnerHTML={{ __html: shown.svg }} />
            ) : (
              <p className="px-6 text-center text-sm text-ink-muted">{t("Fill in the details and your QR code appears here.")}</p>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <DownloadButton primary data={() => svgToPng(shown.svg, size)} fileName={`${fileBase}.png`} label="PNG" className={cn(!shown.svg && "pointer-events-none opacity-40")} />
            <DownloadButton primary data={() => shown.svg} fileName={`${fileBase}.svg`} mime="image/svg+xml" label="SVG" className={cn("bg-white !text-ink", !shown.svg && "pointer-events-none opacity-40")} />
          </div>
        </Panel>
        {result.error && <Notice tone="warning">{t(result.error)}</Notice>}
        {!result.error && ratio < 3 && <Notice tone="warning">{t("The two colours are too similar ({ratio}:1). Many scanners need strong contrast; aim for at least 4:1.", { ratio: ratio.toFixed(1) })}</Notice>}
        {!result.error && weakEyes(look) && <Notice tone="warning">{t("Circle eye frames with square centres are harder for some scanners. Pick a round or rounded eye centre for print.")}</Notice>}
        {!result.error && look.caption.trim() && contrastRatio(filledFrame(look.frame) ? look.frameText : look.frameColor, filledFrame(look.frame) ? look.frameColor : look.light) < 4.5 && (
          <Notice tone="warning">{t("The caption is hard to read on its background. Choose colours with more contrast.")}</Notice>
        )}
        {!result.error && !darkOnLight && <Notice tone="warning">{t("Light code on a dark background (inverted) does not scan on some older phones. Test it before printing.")}</Notice>}
        {shown.payload && (
          <details className="rounded-xl border-2 border-ink bg-white p-3 text-xs shadow-chunky-sm">
            <summary className="cursor-pointer font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ink">{t("Encoded data")}</summary>
            <pre className="kp-scroll mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-all font-mono text-[11.5px] text-ink-soft">{shown.payload}</pre>
          </details>
        )}
        <p className="text-xs text-ink-soft">
          {rich(t("Codes are static: they never expire and don\'t pass through any redirect service. Need the code inside a document? <a>Add a QR code to a PDF</a>."), {
            a: (c) => (
              <Link href="/add-qr-code" className="font-bold text-violet underline">
                {c}
              </Link>
            ),
          })}
        </p>
      </div>
    </div>
  );
}
