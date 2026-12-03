import QRCode from "qrcode";
import jsQR from "jsqr";
import { it } from "vitest";
import { buildQr, rasterise, EYE_FRAMES, EYE_BALLS, MODULE_SHAPES } from "./qr-styles";
import { QR_DESIGNS } from "./qr-templates";
it("debug", () => {
  const urls = ["https://kissthepdf.com/qr-code-generator?ref=menu", "hi", "BEGIN:VCARD\nVERSION:3.0\nN:Rao;Asha;;;\nFN:Asha Rao\nORG:Example Studio\nTEL;TYPE=CELL:+91 98123 45678\nEMAIL:asha@example.com\nEND:VCARD"];
  const base = QR_DESIGNS[0].look;
  for (const ef of EYE_FRAMES) for (const eb of EYE_BALLS) {
    let fails = 0, tot = 0;
    for (const url of urls) { const qr = QRCode.create(url, { errorCorrectionLevel: "M" }); const n = qr.modules.size;
    for (let s = 3; s <= 12; s++) { tot++;
      const img = rasterise(buildQr(n,(r,c)=>!!qr.modules.get(r,c),{...base, eyeFrame: ef.value, eyeBall: eb.value},{margin:4}), s);
      if (jsQR(img.data,img.width,img.height)?.data!==url) fails++; } }
    console.log("EYE", ef.value, eb.value, fails, "/", tot);
  }
  for (const ms of MODULE_SHAPES) {
    let fails = 0, tot = 0;
    for (const url of urls) { const qr = QRCode.create(url, { errorCorrectionLevel: "M" }); const n = qr.modules.size;
    for (let s = 3; s <= 12; s++) { tot++;
      const img = rasterise(buildQr(n,(r,c)=>!!qr.modules.get(r,c),{...base, module: ms.value},{margin:4}), s);
      if (jsQR(img.data,img.width,img.height)?.data!==url) fails++; } }
    console.log("MOD", ms.value, fails, "/", tot);
  }
});
