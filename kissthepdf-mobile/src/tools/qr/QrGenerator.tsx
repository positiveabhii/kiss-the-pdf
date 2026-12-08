import QRCode from "qrcode";
import { useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { captureRef } from "react-native-view-shot";
import { Download, FileCode2 } from "lucide-react-native";
import {
  contrastRatio,
  emailPayload,
  geoPayload,
  normaliseUrl,
  phonePayload,
  qrSvg,
  smsPayload,
  upiPayload,
  vcardPayload,
  whatsappPayload,
  wifiPayload,
  type QrStyle,
} from "@web/features/tools/everyday/qr-core";
import { errorMessage, readBytes, shareFile, writeResult } from "@/lib/files";
import { SaveToPhotosButton } from "@/tools/shared/SaveToPhotos";
import { Button, Card, Field, Notice, Row, Segmented, Select, T, TextField, Toggle } from "@/ui/primitives";

type Kind = "url" | "text" | "wifi" | "contact" | "upi" | "whatsapp" | "phone" | "sms" | "email" | "geo";

const KINDS: { value: Kind; label: string }[] = [
  { value: "url", label: "Link (URL)" },
  { value: "text", label: "Plain text" },
  { value: "wifi", label: "Wi-Fi network" },
  { value: "contact", label: "Contact card (vCard)" },
  { value: "upi", label: "UPI payment" },
  { value: "whatsapp", label: "WhatsApp chat" },
  { value: "phone", label: "Phone call" },
  { value: "sms", label: "Text message (SMS)" },
  { value: "email", label: "Email" },
  { value: "geo", label: "Map location" },
];

const COLOURS = [
  { value: "#000000/#ffffff", label: "Black" },
  { value: "#1e3a8a/#ffffff", label: "Navy" },
  { value: "#7c2d12/#fff7ed", label: "Brown" },
  { value: "#14532d/#f0fdf4", label: "Green" },
  { value: "#ffffff/#000000", label: "Inverted" },
];

type Form = Record<string, string>;

function payloadFor(kind: Kind, f: Form, hidden: boolean): string {
  const v = (k: string) => (f[k] ?? "").trim();
  switch (kind) {
    case "url":
      if (!v("url")) throw new Error("Type a link.");
      return normaliseUrl(v("url"));
    case "text":
      if (!v("text")) throw new Error("Type some text.");
      return f.text;
    case "wifi":
      if (!v("ssid")) throw new Error("Type the network name.");
      return wifiPayload({ ssid: f.ssid, password: f.password ?? "", security: (f.security as "WPA" | "WEP" | "nopass") || "WPA", hidden });
    case "contact":
      return vcardPayload({ firstName: v("first"), lastName: v("last"), org: v("org"), title: v("title"), phone: "", mobile: v("phone"), email: v("email"), website: v("website"), street: v("street"), city: v("city"), region: v("region"), postcode: v("postcode"), country: v("country"), note: "" });
    case "upi":
      return upiPayload({ vpa: v("vpa"), name: v("name"), amount: v("amount"), note: v("note") });
    case "whatsapp":
      if (!v("number")) throw new Error("Type the phone number with country code, e.g. 91 98765 43210.");
      return whatsappPayload(v("number"), f.message ?? "");
    case "phone":
      if (!v("number")) throw new Error("Type a phone number.");
      return phonePayload(v("number"));
    case "sms":
      if (!v("number")) throw new Error("Type a phone number.");
      return smsPayload(v("number"), f.message ?? "");
    case "email":
      if (!v("to")) throw new Error("Type an email address.");
      return emailPayload(v("to"), f.subject ?? "", f.body ?? "");
    case "geo": {
      const lat = Number(v("lat"));
      const lng = Number(v("lng"));
      if (!v("lat") || !v("lng") || !(Math.abs(lat) <= 90) || !(Math.abs(lng) <= 180)) throw new Error("Type a latitude (−90 to 90) and longitude (−180 to 180).");
      return geoPayload(lat, lng, v("label") || undefined);
    }
  }
}

const FIELDS: Record<Kind, { key: string; label: string; placeholder?: string; multiline?: boolean; secure?: boolean; keyboard?: "email-address" | "phone-pad" | "url" | "decimal-pad" | "numbers-and-punctuation" }[]> = {
  url: [{ key: "url", label: "Link", placeholder: "https://example.com", keyboard: "url" }],
  text: [{ key: "text", label: "Text", multiline: true }],
  wifi: [
    { key: "ssid", label: "Network name (SSID)" },
    { key: "password", label: "Password", secure: true },
  ],
  contact: [
    { key: "first", label: "First name" },
    { key: "last", label: "Last name" },
    { key: "org", label: "Company" },
    { key: "title", label: "Job title" },
    { key: "phone", label: "Phone", keyboard: "phone-pad" },
    { key: "email", label: "Email", keyboard: "email-address" },
    { key: "website", label: "Website", keyboard: "url" },
    { key: "street", label: "Street" },
    { key: "city", label: "City" },
    { key: "region", label: "State" },
    { key: "postcode", label: "PIN / postcode", keyboard: "numbers-and-punctuation" },
    { key: "country", label: "Country" },
  ],
  upi: [
    { key: "vpa", label: "UPI ID", placeholder: "name@okhdfcbank", keyboard: "email-address" },
    { key: "name", label: "Payee name" },
    { key: "amount", label: "Amount in ₹ (optional)", keyboard: "decimal-pad" },
    { key: "note", label: "Note (optional)" },
  ],
  whatsapp: [
    { key: "number", label: "Phone number with country code", keyboard: "phone-pad" },
    { key: "message", label: "Message (optional)", multiline: true },
  ],
  phone: [{ key: "number", label: "Phone number", keyboard: "phone-pad" }],
  sms: [
    { key: "number", label: "Phone number", keyboard: "phone-pad" },
    { key: "message", label: "Message", multiline: true },
  ],
  email: [
    { key: "to", label: "To", keyboard: "email-address" },
    { key: "subject", label: "Subject" },
    { key: "body", label: "Message", multiline: true },
  ],
  geo: [
    { key: "lat", label: "Latitude", keyboard: "numbers-and-punctuation" },
    { key: "lng", label: "Longitude", keyboard: "numbers-and-punctuation" },
    { key: "label", label: "Place name (optional)" },
  ],
};

export function QrCodeGenerator() {
  const [kind, setKind] = useState<Kind>("url");
  const [form, setForm] = useState<Form>({ security: "WPA" });
  const [hidden, setHidden] = useState(false);
  const [colours, setColours] = useState(COLOURS[0].value);
  const [shape, setShape] = useState<QrStyle["shape"]>("square");
  const [ecc, setEcc] = useState<"L" | "M" | "Q" | "H">("M");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const shot = useRef<React.ComponentRef<typeof View>>(null);
  const [dark, light] = colours.split("/");

  const result = useMemo(() => {
    try {
      const payload = payloadFor(kind, form, hidden);
      const qr = QRCode.create(payload, { errorCorrectionLevel: ecc });
      const size = qr.modules.size;
      const svg = qrSvg(size, (r, c) => !!qr.modules.get(r, c), { dark, light, margin: 4, shape, logoFraction: 0 });
      return { svg, payload, version: qr.version, error: null };
    } catch (e) {
      return { svg: "", payload: "", version: 0, error: errorMessage(e) };
    }
  }, [kind, form, hidden, ecc, dark, light, shape]);

  const lowContrast = contrastRatio(dark, light) < 4;
  const inverted = contrastRatio(dark, "#000000") > contrastRatio(light, "#000000");
  const fileBase = `qr-${kind}`;
  /** Renders the code to a PNG file (used by both share and Save to Photos). */
  const pngFile = async () => writeResult(`${fileBase}.png`, await readBytes(await captureRef(shot, { format: "png", width: 1024, height: 1024, result: "tmpfile" })), "image/png");

  return (
    <View style={{ gap: 16 }}>
      <Card>
        <Field label="QR code for">
          <Select title="QR code for" value={kind} onChange={(k) => { setKind(k); setErr(null); }} options={KINDS} />
        </Field>
        {FIELDS[kind].map((f) => (
          <Field key={f.key} label={f.label}>
            <TextField
              value={form[f.key] ?? ""}
              onChangeText={(t) => setForm((x) => ({ ...x, [f.key]: t }))}
              placeholder={f.placeholder}
              multiline={f.multiline}
              secureTextEntry={f.secure}
              keyboardType={f.keyboard}
              autoCapitalize={f.keyboard === "email-address" || f.keyboard === "url" ? "none" : "sentences"}
              autoCorrect={false}
            />
          </Field>
        ))}
        {kind === "wifi" ? (
          <>
            <Segmented label="Security" value={form.security || "WPA"} onChange={(s) => setForm((x) => ({ ...x, security: s }))} options={[{ value: "WPA", label: "WPA/WPA2/WPA3" }, { value: "WEP", label: "WEP" }, { value: "nopass", label: "None" }]} />
            <Toggle label="Hidden network" checked={hidden} onChange={setHidden} />
          </>
        ) : null}
        {kind === "upi" ? <T variant="small">Anyone scanning pays this UPI ID. Check it carefully; payments can't be reversed.</T> : null}
      </Card>

      <Card>
        <Segmented label="Colours" value={colours} onChange={setColours} options={COLOURS} />
        <Segmented label="Dots" value={shape} onChange={setShape} options={[{ value: "square", label: "Square" }, { value: "rounded", label: "Rounded" }, { value: "dots", label: "Dots" }]} />
        <Segmented label="Error correction" value={ecc} onChange={setEcc} options={[{ value: "L", label: "Low" }, { value: "M", label: "Medium" }, { value: "Q", label: "High" }, { value: "H", label: "Max" }]} />
        <T variant="small">Higher error correction still scans when the code is scratched or partly covered, but makes a denser code.</T>
      </Card>

      {result.error ? (
        <Notice tone="info">{result.error}</Notice>
      ) : (
        <Card>
          <View ref={shot} collapsable={false} style={{ alignSelf: "center", width: 260, height: 260, backgroundColor: light }}>
            <SvgXml xml={result.svg} width={260} height={260} />
          </View>
          <T variant="small" style={{ textAlign: "center" }}>
            Version {result.version} · {result.payload.length} characters
          </T>
          {lowContrast ? <Notice tone="warning">These colours have low contrast; some phones may not scan it.</Notice> : null}
          {inverted ? <Notice tone="warning">Light-on-dark codes don't scan in some older apps. Test it before printing.</Notice> : null}
          <Row>
            <Button
              style={{ flex: 1 }}
              icon={Download}
              title="PNG"
              busy={busy}
              onPress={async () => {
                setBusy(true);
                setErr(null);
                try {
                  await shareFile(await pngFile());
                } catch (e) {
                  setErr(errorMessage(e));
                } finally {
                  setBusy(false);
                }
              }}
            />
            <Button style={{ flex: 1 }} kind="secondary" icon={FileCode2} title="SVG" onPress={() => shareFile(writeResult(`${fileBase}.svg`, result.svg, "image/svg+xml")).catch((e) => setErr(errorMessage(e)))} />
          </Row>
          <SaveToPhotosButton small={false} files={async () => [await pngFile()]} />
          {err ? <Notice tone="error">{err}</Notice> : null}
        </Card>
      )}
    </View>
  );
}
