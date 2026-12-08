import { CameraView, scanFromURLAsync, useCameraPermissions, type BarcodeScanningResult } from "expo-camera";
import * as Linking from "expo-linking";
import { useState } from "react";
import { Alert, View } from "react-native";
import { Images, ScanLine } from "lucide-react-native";
import { parseQrPayload, type ParsedQr } from "@web/features/tools/everyday/qr-core";
import { CopyButton, ShareTextButton } from "@/kit/results";
import { errorMessage, pickImages, writeResult, shareFile } from "@/lib/files";
import { Button, Card, Notice, Row, T } from "@/ui/primitives";

function Line({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <View>
      <T variant="small">{label}</T>
      <T variant="bodyBold" selectable>
        {value}
      </T>
    </View>
  );
}

/** Opening a link from a scanned code is the user's choice, shown in full first (QR phishing is common). */
function confirmOpen(href: string, what: string) {
  Alert.alert(`Open this ${what}?`, href, [
    { text: "Cancel", style: "cancel" },
    { text: "Open", onPress: () => Linking.openURL(href).catch(() => Alert.alert("No app on this phone can open it.")) },
  ]);
}

function Result({ raw, parsed }: { raw: string; parsed: ParsedQr }) {
  return (
    <Card>
      {parsed.kind === "url" ? (
        <>
          <T variant="heading">Link</T>
          <Line label="Goes to" value={parsed.url} />
          <T variant="small">Check the address before opening. Scam codes often use look-alike names.</T>
          <Button title="Open link" onPress={() => confirmOpen(parsed.url, "link")} />
        </>
      ) : parsed.kind === "wifi" ? (
        <>
          <T variant="heading">Wi-Fi network</T>
          <Line label="Network" value={parsed.ssid} />
          <Line label="Password" value={parsed.password || "(none)"} />
          <Line label="Security" value={parsed.security} />
          {parsed.password ? <CopyButton text={parsed.password} label="Copy password" /> : null}
        </>
      ) : parsed.kind === "contact" ? (
        <>
          <T variant="heading">{parsed.name}</T>
          <Line label="Company" value={parsed.org} />
          <Line label="Job title" value={parsed.title} />
          <Line label="Phone" value={parsed.phones.join(", ")} />
          <Line label="Email" value={parsed.emails.join(", ")} />
          <Line label="Website" value={parsed.urls.join(", ")} />
          <Line label="Address" value={parsed.address} />
          <Button
            title="Save to contacts (.vcf)"
            onPress={() => shareFile(writeResult(`${parsed.name.replace(/[^\w -]/g, "") || "contact"}.vcf`, parsed.vcard, "text/vcard")).catch((e) => Alert.alert(errorMessage(e)))}
          />
        </>
      ) : parsed.kind === "upi" ? (
        <>
          <T variant="heading">UPI payment</T>
          <Line label="Pay to" value={parsed.name} />
          <Line label="UPI ID" value={parsed.vpa} />
          <Line label="Amount" value={parsed.amount ? `₹${parsed.amount}` : "Not set; you type it"} />
          <Line label="Note" value={parsed.note} />
          <T variant="small">Make sure the name matches who you mean to pay. Your UPI app will show it again before you confirm.</T>
          <Button title="Pay with a UPI app" onPress={() => confirmOpen(parsed.href, "payment in your UPI app")} />
        </>
      ) : parsed.kind === "email" ? (
        <>
          <T variant="heading">Email</T>
          <Line label="To" value={parsed.to} />
          <Line label="Subject" value={parsed.subject} />
          <Line label="Message" value={parsed.body} />
          <Button title="Write email" onPress={() => confirmOpen(parsed.href, "email")} />
        </>
      ) : parsed.kind === "sms" ? (
        <>
          <T variant="heading">Text message</T>
          <Line label="To" value={parsed.number} />
          <Line label="Message" value={parsed.message} />
          <Button title="Open in Messages" onPress={() => confirmOpen(parsed.href, "message")} />
        </>
      ) : parsed.kind === "phone" ? (
        <>
          <T variant="heading">Phone number</T>
          <Line label="Number" value={parsed.number} />
          <Button title="Call" onPress={() => confirmOpen(parsed.href, "phone call")} />
        </>
      ) : parsed.kind === "geo" ? (
        <>
          <T variant="heading">Location</T>
          <Line label="Coordinates" value={`${parsed.lat}, ${parsed.lng}`} />
          <Button title="Open in Maps" onPress={() => confirmOpen(parsed.href, "location in Maps")} />
        </>
      ) : parsed.kind === "event" ? (
        <>
          <T variant="heading">{parsed.title || "Event"}</T>
          <Line label="Starts" value={parsed.start} />
          <Line label="Ends" value={parsed.end} />
          <Line label="Where" value={parsed.location} />
          <Button title="Add to calendar (.ics)" onPress={() => shareFile(writeResult("event.ics", parsed.ics, "text/calendar")).catch((e) => Alert.alert(errorMessage(e)))} />
        </>
      ) : (
        <>
          <T variant="heading">Text</T>
          <T selectable>{parsed.text}</T>
        </>
      )}
      <Row>
        <CopyButton text={raw} label="Copy raw text" />
        <ShareTextButton text={raw} fileName="qr-content.txt" />
      </Row>
    </Card>
  );
}

export function QrCodeScanner() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [raw, setRaw] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const onScan = (r: BarcodeScanningResult) => {
    if (!scanning) return;
    setScanning(false);
    setRaw(r.data);
  };

  const fromPhoto = async () => {
    setErr(null);
    try {
      const [img] = await pickImages({ multiple: false });
      if (!img) return;
      const found = await scanFromURLAsync(img.uri, ["qr"]);
      if (!found.length) throw new Error("No QR code found in that photo. Try a sharper photo, or crop it closer to the code.");
      setRaw(found[0].data);
    } catch (e) {
      setErr(errorMessage(e));
    }
  };

  const start = async () => {
    setErr(null);
    setRaw(null);
    if (!permission?.granted) {
      const p = await requestPermission();
      if (!p.granted) {
        setErr(p.canAskAgain ? "The camera is needed to scan. You can still scan a code from a photo." : "Camera access is off for KissThePDF. Turn it on in Settings, or scan a code from a photo instead.");
        return;
      }
    }
    setScanning(true);
  };

  return (
    <View style={{ gap: 16 }}>
      {scanning ? (
        <View style={{ gap: 8 }}>
          <View style={{ height: 360, borderRadius: 16, overflow: "hidden", backgroundColor: "#000" }}>
            <CameraView style={{ flex: 1 }} facing="back" barcodeScannerSettings={{ barcodeTypes: ["qr"] }} onBarcodeScanned={onScan} />
          </View>
          <T variant="small" style={{ textAlign: "center" }}>
            Point the camera at a QR code. Images are read on the phone and never saved.
          </T>
          <Button kind="secondary" title="Stop" onPress={() => setScanning(false)} />
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          <Button icon={ScanLine} title={raw ? "Scan another code" : "Scan with camera"} onPress={start} />
          <Button kind="secondary" icon={Images} title="Scan from a photo" onPress={fromPhoto} />
        </View>
      )}
      {err ? <Notice tone="warning">{err}</Notice> : null}
      {raw !== null ? <Result raw={raw} parsed={parseQrPayload(raw)} /> : null}
    </View>
  );
}
