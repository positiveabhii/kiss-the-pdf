// Copied from kissthepdf-web/src/features/tools/everyday/qr-core.ts by scripts/sync-from-web.mjs (source sha256 29f55ff0c50e).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * QR payload builders (the text a phone camera understands for Wi-Fi,
 * contacts, payments…), a parser for scanned payloads, and an SVG renderer
 * for a QR module matrix.
 */

/* --------------------------------- Builders --------------------------------- */

/** Escapes \ ; , : " for the MECARD-style WIFI: payload. */
export function escapeWifi(s: string): string {
  return s.replace(/([\\;,:"])/g, "\\$1");
}

export type WifiInput = { ssid: string; password: string; security: "WPA" | "WEP" | "nopass"; hidden: boolean };

/** WIFI:T:WPA;S:MyNetwork;P:secret;H:true;; (scanned by iOS and Android cameras). */
export function wifiPayload(w: WifiInput): string {
  if (!w.ssid) throw new Error("Enter the network name (SSID).");
  if (w.security !== "nopass" && !w.password) throw new Error("Enter the Wi-Fi password, or choose No password.");
  if (w.security === "WPA" && w.password.length < 8) throw new Error("WPA/WPA2/WPA3 passwords are at least 8 characters.");
  const parts = [`T:${w.security}`, `S:${escapeWifi(w.ssid)}`];
  if (w.security !== "nopass") parts.push(`P:${escapeWifi(w.password)}`);
  if (w.hidden) parts.push("H:true");
  return `WIFI:${parts.join(";")};;`;
}

/** Escapes text for vCard / iCalendar property values. */
export function escapeVText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([;,])/g, "\\$1");
}

export type VCardInput = {
  firstName: string;
  lastName: string;
  org: string;
  title: string;
  phone: string;
  mobile: string;
  email: string;
  website: string;
  street: string;
  city: string;
  region: string;
  postcode: string;
  country: string;
  note: string;
};

/** vCard 3.0, the version every phone's contacts app imports from a QR code. */
export function vcardPayload(v: VCardInput): string {
  const full = [v.firstName, v.lastName].map((s) => s.trim()).filter(Boolean).join(" ");
  if (!full && !v.org.trim()) throw new Error("Enter a name or a company.");
  const e = escapeVText;
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `N:${e(v.lastName.trim())};${e(v.firstName.trim())};;;`, `FN:${e(full || v.org.trim())}`];
  if (v.org.trim()) lines.push(`ORG:${e(v.org.trim())}`);
  if (v.title.trim()) lines.push(`TITLE:${e(v.title.trim())}`);
  if (v.mobile.trim()) lines.push(`TEL;TYPE=CELL:${v.mobile.trim()}`);
  if (v.phone.trim()) lines.push(`TEL;TYPE=WORK,VOICE:${v.phone.trim()}`);
  if (v.email.trim()) lines.push(`EMAIL:${v.email.trim()}`);
  if (v.website.trim()) lines.push(`URL:${v.website.trim()}`);
  if ([v.street, v.city, v.region, v.postcode, v.country].some((s) => s.trim())) {
    lines.push(`ADR;TYPE=WORK:;;${e(v.street.trim())};${e(v.city.trim())};${e(v.region.trim())};${e(v.postcode.trim())};${e(v.country.trim())}`);
  }
  if (v.note.trim()) lines.push(`NOTE:${e(v.note.trim())}`);
  lines.push("END:VCARD");
  return lines.join("\n");
}

export function emailPayload(to: string, subject: string, body: string): string {
  if (!to.trim()) throw new Error("Enter the email address.");
  const q = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join("&");
  return `mailto:${to.trim()}${q ? `?${q}` : ""}`;
}

/** SMSTO:number:message, which both iOS and Android cameras open in Messages. */
export function smsPayload(number: string, message: string): string {
  const n = number.replace(/[^\d+]/g, "");
  if (!n) throw new Error("Enter the phone number.");
  return `SMSTO:${n}:${message}`;
}

export function phonePayload(number: string): string {
  const n = number.replace(/[^\d+*#]/g, "");
  if (!n) throw new Error("Enter the phone number.");
  return `tel:${n}`;
}

export function whatsappPayload(number: string, message: string): string {
  const n = number.replace(/\D/g, "");
  if (n.length < 8) throw new Error("Enter the number with country code, e.g. 919812345678.");
  return `https://wa.me/${n}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export function geoPayload(lat: number, lng: number, label?: string): string {
  if (!(lat >= -90 && lat <= 90)) throw new Error("Latitude must be between -90 and 90.");
  if (!(lng >= -180 && lng <= 180)) throw new Error("Longitude must be between -180 and 180.");
  return `geo:${lat},${lng}${label ? `?q=${lat},${lng}(${encodeURIComponent(label)})` : ""}`;
}

/** A UPI ID (VPA): name@bank, e.g. shop.owner@okicici. */
export const VPA_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,255}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;

export type UpiInput = { vpa: string; name: string; amount: string; note: string; reference?: string };

/** upi://pay?pa=…&pn=…&am=…&cu=INR&tn=… (NPCI UPI linking spec), scanned by GPay, PhonePe, Paytm, BHIM. */
export function upiPayload(u: UpiInput): string {
  const vpa = u.vpa.trim();
  if (!VPA_RE.test(vpa)) throw new Error("Enter a valid UPI ID such as name@okhdfcbank.");
  if (!u.name.trim()) throw new Error("Enter the payee name as it appears on the bank account.");
  const params: [string, string][] = [
    ["pa", vpa],
    ["pn", u.name.trim()],
  ];
  if (u.amount.trim()) {
    const am = Number(u.amount);
    if (!(am > 0) || am > 100000000) throw new Error("Enter an amount above zero, or leave it empty to let the payer type it.");
    params.push(["am", am.toFixed(2)]);
  }
  params.push(["cu", "INR"]);
  if (u.note.trim()) params.push(["tn", u.note.trim().slice(0, 80)]);
  if (u.reference?.trim()) params.push(["tr", u.reference.trim()]);
  return `upi://pay?${params.map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%40/g, "@")}`).join("&")}`;
}

export type EventInput = { title: string; location: string; start: string; end: string; allDay: boolean; description: string };

const icsStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** iCalendar VEVENT. `start`/`end` are datetime-local values (visitor's local time) or dates when all-day. */
export function eventPayload(e: EventInput): string {
  if (!e.title.trim()) throw new Error("Enter the event title.");
  if (!e.start) throw new Error("Pick when the event starts.");
  const lines = ["BEGIN:VEVENT", `SUMMARY:${escapeVText(e.title.trim())}`];
  if (e.allDay) {
    const s = e.start.slice(0, 10).replace(/-/g, "");
    const endDate = e.end ? e.end.slice(0, 10) : e.start.slice(0, 10);
    const next = new Date(`${endDate}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    lines.push(`DTSTART;VALUE=DATE:${s}`, `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, "")}`);
  } else {
    const start = new Date(e.start);
    if (Number.isNaN(start.getTime())) throw new Error("The start time is not a valid date.");
    const end = e.end ? new Date(e.end) : new Date(start.getTime() + 3600_000);
    if (end < start) throw new Error("The event ends before it starts.");
    lines.push(`DTSTART:${icsStamp(start)}`, `DTEND:${icsStamp(end)}`);
  }
  if (e.location.trim()) lines.push(`LOCATION:${escapeVText(e.location.trim())}`);
  if (e.description.trim()) lines.push(`DESCRIPTION:${escapeVText(e.description.trim())}`);
  lines.push("END:VEVENT");
  return lines.join("\n");
}

/** Adds https:// to a bare domain so phones open it as a link. */
export function normaliseUrl(raw: string): string {
  const s = raw.trim();
  if (!s) throw new Error("Enter a web address.");
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return s;
  return `https://${s}`;
}

/* --------------------------------- Parser --------------------------------- */

export type ParsedQr =
  | { kind: "url"; url: string }
  | { kind: "wifi"; ssid: string; password: string; security: string; hidden: boolean }
  | { kind: "contact"; name: string; org?: string; phones: string[]; emails: string[]; urls: string[]; address?: string; title?: string; vcard: string }
  | { kind: "email"; to: string; subject?: string; body?: string; href: string }
  | { kind: "sms"; number: string; message: string; href: string }
  | { kind: "phone"; number: string; href: string }
  | { kind: "geo"; lat: number; lng: number; href: string }
  | { kind: "upi"; vpa: string; name?: string; amount?: string; note?: string; href: string }
  | { kind: "event"; title: string; start?: string; end?: string; location?: string; ics: string }
  | { kind: "text"; text: string };

/** Splits "a;b\;c" on unescaped separators and unescapes. */
function splitEscaped(s: string, sep: string): string[] {
  const out: string[] = [];
  let cur = "";
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === "\\" && i + 1 < s.length) {
      cur += s[++i];
    } else if (c === sep) {
      out.push(cur);
      cur = "";
    } else cur += c;
  }
  out.push(cur);
  return out;
}

function unescapeVText(s: string): string {
  return s.replace(/\\n/gi, "\n").replace(/\\([\\;,])/g, "$1");
}

/** Reads a vCard / iCalendar body into [name, params, value] rows (unfolding continuation lines). */
function contentLines(text: string): { name: string; params: string; value: string }[] {
  const unfolded = text.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "");
  return unfolded
    .split("\n")
    .map((l) => {
      const i = l.indexOf(":");
      if (i < 0) return null;
      const head = l.slice(0, i);
      const [name, ...params] = head.split(";");
      return { name: name.toUpperCase().replace(/^ITEM\d+\./, ""), params: params.join(";"), value: l.slice(i + 1) };
    })
    .filter((x): x is { name: string; params: string; value: string } => !!x);
}

function icsToLocal(v: string): string | undefined {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(v.trim());
  if (!m) return v || undefined;
  if (!m[4]) return `${m[1]}-${m[2]}-${m[3]}`;
  const iso = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}${m[7] ? "Z" : ""}`;
  return iso;
}

export function parseQrPayload(raw: string): ParsedQr {
  const text = raw.trim();
  const upper = text.toUpperCase();

  if (upper.startsWith("WIFI:")) {
    const fields: Record<string, string> = {};
    for (const part of splitEscaped(text.slice(5), ";")) {
      const i = part.indexOf(":");
      if (i > 0) fields[part.slice(0, i).toUpperCase()] = part.slice(i + 1);
    }
    return { kind: "wifi", ssid: fields.S ?? "", password: fields.P ?? "", security: fields.T || "nopass", hidden: /^true$/i.test(fields.H ?? "") };
  }

  if (upper.startsWith("BEGIN:VCARD")) {
    const rows = contentLines(text);
    const get = (n: string) => rows.filter((r) => r.name === n).map((r) => unescapeVText(r.value).trim()).filter(Boolean);
    const fn = get("FN")[0];
    const n = rows.find((r) => r.name === "N");
    const nParts = n ? splitEscaped(n.value, ";") : [];
    const adr = rows.find((r) => r.name === "ADR");
    return {
      kind: "contact",
      name: fn || [nParts[1], nParts[0]].filter(Boolean).join(" ") || get("ORG")[0] || "Contact",
      org: get("ORG")[0]?.replace(/;/g, ", "),
      title: get("TITLE")[0],
      phones: get("TEL"),
      emails: get("EMAIL"),
      urls: get("URL"),
      address: adr ? splitEscaped(adr.value, ";").map((s) => s.trim()).filter(Boolean).join(", ") : undefined,
      vcard: text,
    };
  }

  if (upper.startsWith("MECARD:")) {
    const fields: Record<string, string[]> = {};
    for (const part of splitEscaped(text.slice(7), ";")) {
      const i = part.indexOf(":");
      if (i > 0) (fields[part.slice(0, i).toUpperCase()] ??= []).push(part.slice(i + 1));
    }
    const name = (fields.N?.[0] ?? "").split(",").reverse().join(" ").trim();
    const vc = vcardPayload({
      firstName: name, lastName: "", org: fields.ORG?.[0] ?? "", title: "", phone: "", mobile: fields.TEL?.[0] ?? "", email: fields.EMAIL?.[0] ?? "",
      website: fields.URL?.[0] ?? "", street: fields.ADR?.[0] ?? "", city: "", region: "", postcode: "", country: "", note: fields.NOTE?.[0] ?? "",
    });
    return { kind: "contact", name: name || "Contact", org: fields.ORG?.[0], phones: fields.TEL ?? [], emails: fields.EMAIL ?? [], urls: fields.URL ?? [], address: fields.ADR?.[0], vcard: vc };
  }

  if (upper.includes("BEGIN:VEVENT")) {
    const rows = contentLines(text);
    const get = (n: string) => rows.find((r) => r.name === n)?.value;
    return {
      kind: "event",
      title: unescapeVText(get("SUMMARY") ?? "Event"),
      start: icsToLocal(get("DTSTART") ?? ""),
      end: icsToLocal(get("DTEND") ?? ""),
      location: get("LOCATION") ? unescapeVText(get("LOCATION")!) : undefined,
      ics: text.includes("BEGIN:VCALENDAR") ? text : `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//KissThePDF//QR//EN\n${text}\nEND:VCALENDAR`,
    };
  }

  if (/^mailto:/i.test(text)) {
    const [addr, query = ""] = text.slice(7).split("?");
    const q = new URLSearchParams(query);
    return { kind: "email", to: decodeURIComponent(addr), subject: q.get("subject") ?? undefined, body: q.get("body") ?? undefined, href: text };
  }
  if (upper.startsWith("MATMSG:")) {
    const f: Record<string, string> = {};
    for (const part of splitEscaped(text.slice(7), ";")) {
      const i = part.indexOf(":");
      if (i > 0) f[part.slice(0, i).toUpperCase()] = part.slice(i + 1);
    }
    const to = f.TO ?? "";
    return { kind: "email", to, subject: f.SUB, body: f.BODY, href: emailPayload(to || "", f.SUB ?? "", f.BODY ?? "") };
  }
  if (/^smsto:/i.test(text)) {
    const rest = text.slice(6);
    const i = rest.indexOf(":");
    const number = i < 0 ? rest : rest.slice(0, i);
    const message = i < 0 ? "" : rest.slice(i + 1);
    return { kind: "sms", number, message, href: `sms:${number}${message ? `?body=${encodeURIComponent(message)}` : ""}` };
  }
  if (/^sms:/i.test(text)) {
    const [number, query = ""] = text.slice(4).split("?");
    return { kind: "sms", number, message: new URLSearchParams(query).get("body") ?? "", href: text };
  }
  if (/^tel:/i.test(text)) return { kind: "phone", number: text.slice(4), href: text };
  if (/^geo:/i.test(text)) {
    const m = /^geo:(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i.exec(text);
    if (m) return { kind: "geo", lat: Number(m[1]), lng: Number(m[2]), href: text };
  }
  if (/^upi:\/\/pay\?/i.test(text)) {
    const q = new URLSearchParams(text.slice(text.indexOf("?") + 1));
    return { kind: "upi", vpa: q.get("pa") ?? "", name: q.get("pn") ?? undefined, amount: q.get("am") ?? undefined, note: q.get("tn") ?? undefined, href: text };
  }
  if (/^(https?:\/\/|www\.)\S+$/i.test(text)) return { kind: "url", url: /^www\./i.test(text) ? `https://${text}` : text };
  return { kind: "text", text };
}

/* --------------------------------- Renderer --------------------------------- */

export type QrStyle = {
  dark: string;
  light: string;
  /** Quiet zone in modules (the spec asks for 4). */
  margin: number;
  /** "square" modules or rounded "dots". */
  shape: "square" | "dots" | "rounded";
  /** Clear a centred square of this fraction of the symbol (0 = none) for a logo. */
  logoFraction: number;
};

/** True for modules inside the three finder patterns (drawn as solid squares in every style). */
function inFinder(r: number, c: number, size: number): boolean {
  return (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
}

/**
 * SVG markup for a QR matrix. `get(r, c)` is true for dark modules. One path
 * per layer keeps files small; the viewBox is in module units, so it scales.
 */
export function qrSvg(size: number, get: (r: number, c: number) => boolean, s: QrStyle, logo?: { href: string; aspect: number }): string {
  const m = s.margin;
  const total = size + 2 * m;
  const hole = s.logoFraction > 0 ? Math.ceil(size * s.logoFraction) | 1 : 0; // odd, so it centres on a module
  const h0 = (size - hole) / 2; // QR sizes are odd, so this is a whole module
  const inHole = (r: number, c: number) => hole > 0 && r >= h0 && r < h0 + hole && c >= h0 && c < h0 + hole;
  let d = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!get(r, c) || inHole(r, c)) continue;
      const x = c + m;
      const y = r + m;
      if (s.shape === "square" || inFinder(r, c, size)) d += `M${x} ${y}h1v1h-1z`;
      else if (s.shape === "dots") d += `M${x + 0.5} ${y + 0.08}a0.42 0.42 0 1 1 0 0.84a0.42 0.42 0 1 1 0-0.84z`;
      else d += `M${x + 0.25} ${y}h0.5a0.25 0.25 0 0 1 0.25 0.25v0.5a0.25 0.25 0 0 1-0.25 0.25h-0.5a0.25 0.25 0 0 1-0.25-0.25v-0.5a0.25 0.25 0 0 1 0.25-0.25z`;
    }
  }
  let logoSvg = "";
  if (logo && hole > 0) {
    const pad = 0.6;
    const box = hole - pad * 2;
    let w = box;
    let h = box;
    if (logo.aspect > 1) h = box / logo.aspect;
    else w = box * logo.aspect;
    const x = m + h0 + pad + (box - w) / 2;
    const y = m + h0 + pad + (box - h) / 2;
    logoSvg = `<image href="${logo.href}" x="${x.toFixed(3)}" y="${y.toFixed(3)}" width="${w.toFixed(3)}" height="${h.toFixed(3)}" preserveAspectRatio="xMidYMid meet"/>`;
  }
  const bg = s.light === "transparent" ? "" : `<rect width="${total}" height="${total}" fill="${s.light}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="${s.shape === "square" ? "crispEdges" : "geometricPrecision"}">${bg}<path fill="${s.dark}" d="${d}"/>${logoSvg}</svg>`;
}

/** WCAG relative-luminance contrast ratio between two #rrggbb colours. */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => {
    const v = hex.replace("#", "");
    const full = v.length === 3 ? v.split("").map((x) => x + x).join("") : v;
    const [r, g, bl] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
