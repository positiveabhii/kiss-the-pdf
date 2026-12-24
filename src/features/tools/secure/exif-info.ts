/**
 * Turning exifr's per-segment output into what the EXIF viewer shows:
 * a readable summary, a flat tag table, GPS in decimal and DMS, and a
 * plain-language privacy assessment. Pure functions, testable in Node.
 */

import { makeTranslate, type Translate } from "@/i18n/format";
import { msg } from "@/i18n/msg";

export type Segments = Record<string, Record<string, unknown> | undefined>;

export const SEGMENT_LABEL: Record<string, string> = {
  ifd0: "Image",
  exif: "EXIF",
  gps: "GPS",
  ifd1: "Thumbnail",
  interop: "Interop",
  xmp: "XMP",
  iptc: "IPTC",
  icc: "ICC profile",
  jfif: "JFIF",
  ihdr: "PNG header",
  makerNote: "Maker note",
};

/** exifr options: every segment, separated, values translated to readable text. */
export const EXIFR_OPTIONS = {
  tiff: true,
  ifd1: true,
  exif: true,
  gps: true,
  interop: true,
  xmp: true,
  icc: true,
  iptc: true,
  jfif: true,
  ihdr: true,
  makerNote: false,
  userComment: true,
  mergeOutput: false,
  sanitize: true,
} as const;

/** One value as display text (dates, rationals, arrays, binary, nested XMP objects). */
export function formatValue(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? "Invalid date" : v.toISOString().replace("T", " ").replace(/\.000Z$|Z$/, "");
  if (v instanceof Uint8Array || (typeof ArrayBuffer !== "undefined" && v instanceof ArrayBuffer)) {
    const b = v instanceof Uint8Array ? v : new Uint8Array(v);
    const printable = b.length > 0 && b.length <= 200 && b.every((c) => c === 0 || (c >= 32 && c < 127));
    if (printable) return String.fromCharCode(...b).replace(/\0+$/, "");
    return `(${b.length.toLocaleString("en-US")} bytes of binary data)`;
  }
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Math.round(v * 1e6) / 1e6);
  if (Array.isArray(v)) {
    if (v.length > 32 && v.every((x) => typeof x === "number")) return `(${v.length} values)`;
    return v.map(formatValue).join(", ");
  }
  if (typeof v === "object") {
    return Object.entries(v as Record<string, unknown>)
      .map(([k, x]) => `${k}: ${formatValue(x)}`)
      .join("; ");
  }
  return String(v).replace(/\0+$/, "");
}

export interface TagRow {
  segment: string;
  tag: string;
  value: string;
}

/** Every tag of every segment, nested XMP objects flattened to dotted names. */
export function flattenTags(segments: Segments): TagRow[] {
  const rows: TagRow[] = [];
  const walk = (segment: string, prefix: string, obj: Record<string, unknown>, depth: number) => {
    for (const [k, v] of Object.entries(obj)) {
      const name = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === "object" && !Array.isArray(v) && !(v instanceof Date) && !(v instanceof Uint8Array) && depth < 4) {
        walk(segment, name, v as Record<string, unknown>, depth + 1);
      } else {
        rows.push({ segment, tag: name, value: formatValue(v) });
      }
    }
  };
  for (const [seg, data] of Object.entries(segments)) {
    if (data && typeof data === "object") walk(SEGMENT_LABEL[seg] ?? seg, "", data, 0);
  }
  return rows;
}

/** Look a tag up across segments (first non-empty wins). */
export function pick(segments: Segments, ...names: string[]): unknown {
  for (const name of names) {
    for (const seg of Object.values(segments)) {
      const v = seg?.[name];
      if (v !== undefined && v !== null && v !== "") return v;
    }
  }
  return undefined;
}

export function exposureText(t: unknown): string | null {
  if (typeof t !== "number" || !(t > 0)) return null;
  if (t >= 1) return `${Math.round(t * 10) / 10} s`;
  return `1/${Math.round(1 / t)} s`;
}

export interface SummaryItem {
  label: string;
  value: string;
}

/** The handful of facts most people look for. Missing ones are left out. */
export function summarize(segments: Segments): SummaryItem[] {
  const s = (v: unknown) => (v === undefined ? "" : formatValue(v).trim());
  const make = s(pick(segments, "Make"));
  const model = s(pick(segments, "Model"));
  const camera = model && make && model.toLowerCase().startsWith(make.toLowerCase().split(" ")[0]) ? model : [make, model].filter(Boolean).join(" ");
  const lens = s(pick(segments, "LensModel", "Lens", "LensInfo"));
  const fnum = pick(segments, "FNumber", "ApertureValue");
  const focal = pick(segments, "FocalLength");
  const focal35 = pick(segments, "FocalLengthIn35mmFormat");
  const iso = pick(segments, "ISO", "ISOSpeedRatings", "PhotographicSensitivity");
  const date = pick(segments, "DateTimeOriginal", "CreateDate", "DateTimeDigitized", "DateCreated", "ModifyDate", "DateTime");
  const w = pick(segments, "ExifImageWidth", "ImageWidth", "PixelXDimension");
  const h = pick(segments, "ExifImageHeight", "ImageHeight", "PixelYDimension");
  const items: SummaryItem[] = [
    { label: msg("Camera"), value: camera },
    { label: msg("Lens"), value: lens },
    { label: msg("Exposure"), value: exposureText(pick(segments, "ExposureTime")) ?? "" },
    { label: msg("Aperture"), value: typeof fnum === "number" ? `f/${Math.round(fnum * 10) / 10}` : "" },
    { label: "ISO", value: s(iso) },
    {
      label: msg("Focal length"),
      value: typeof focal === "number" ? `${Math.round(focal * 10) / 10} mm${typeof focal35 === "number" && focal35 !== focal ? ` (${focal35} mm equiv.)` : ""}` : "",
    },
    { label: msg("Taken"), value: s(date) },
    { label: msg("Software"), value: s(pick(segments, "Software", "CreatorTool")) },
    { label: msg("Dimensions"), value: typeof w === "number" && typeof h === "number" ? `${w} × ${h} px` : "" },
    { label: msg("Flash"), value: s(pick(segments, "Flash")) },
    { label: msg("Orientation"), value: s(pick(segments, "Orientation")) },
  ];
  return items.filter((i) => i.value);
}

/** 51.5 → 51° 30′ 0.00″ N */
export function toDms(value: number, isLat: boolean): string {
  const hemi = isLat ? (value >= 0 ? "N" : "S") : value >= 0 ? "E" : "W";
  const a = Math.abs(value);
  let d = Math.floor(a);
  let m = Math.floor((a - d) * 60);
  let sec = Math.round(((a - d) * 60 - m) * 60 * 100) / 100;
  if (sec >= 60) {
    sec = 0;
    m++;
  }
  if (m >= 60) {
    m = 0;
    d++;
  }
  return `${d}° ${m}′ ${sec.toFixed(2)}″ ${hemi}`;
}

export interface Gps {
  latitude: number;
  longitude: number;
  altitude?: number;
}

/** Decimal coordinates from the GPS segment, if they are usable. */
export function readGps(segments: Segments): Gps | null {
  const g = segments.gps;
  if (!g) return null;
  const lat = g.latitude;
  const lon = g.longitude;
  if (typeof lat !== "number" || typeof lon !== "number" || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180 || (lat === 0 && lon === 0)) return null;
  const alt = g.GPSAltitude;
  return { latitude: lat, longitude: lon, altitude: typeof alt === "number" ? alt * (g.GPSAltitudeRef === 1 ? -1 : 1) : undefined };
}

/** A plain link the user can choose to open. The viewer never loads it itself. */
export function mapLink(g: Gps): string {
  const lat = g.latitude.toFixed(6);
  const lon = g.longitude.toFixed(6);
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;
}

export type RiskLevel = "high" | "medium" | "low";
export interface Risk {
  level: RiskLevel;
  title: string;
  detail: string;
}

/** What this file gives away, most serious first. */
export function assessPrivacy(segments: Segments, opts: { hasThumbnail?: boolean } = {}, t: Translate = makeTranslate(undefined)): Risk[] {
  const risks: Risk[] = [];
  const gps = readGps(segments);
  const has = (...names: string[]) => pick(segments, ...names) !== undefined;
  const text = (...names: string[]) => formatValue(pick(segments, ...names)).trim();

  if (gps) {
    risks.push({ level: "high", title: msg("Exact location"), detail: t("GPS coordinates show where the photo was taken, often to within a few metres. For photos taken at home this reveals your address.") });
  } else if (segments.gps && Object.keys(segments.gps).length) {
    risks.push({ level: "medium", title: msg("GPS fields"), detail: t("The file has GPS fields (such as time or direction) even though no usable coordinates were found.") });
  }
  const place = text("City", "State", "Country", "Location", "SubLocation", "Sublocation", "ProvinceState", "CountryName");
  if (place) risks.push({ level: "high", title: msg("Place names"), detail: t("IPTC/XMP place fields name a location: {place}.", { place }) });

  const owner = text("Artist", "OwnerName", "CameraOwnerName", "Copyright", "Creator", "By-line", "creator", "Byline");
  if (owner) risks.push({ level: "medium", title: msg("Your name"), detail: t("Author or owner fields identify a person: {owner}.", { owner }) });

  const serial = text("BodySerialNumber", "SerialNumber", "LensSerialNumber", "InternalSerialNumber", "ImageUniqueID");
  if (serial) risks.push({ level: "medium", title: msg("Device serial number"), detail: t("A camera or lens serial number can link this photo to other photos from the same device, even across accounts.") });

  const date = has("DateTimeOriginal", "CreateDate", "DateTimeDigitized", "DateCreated");
  if (date) risks.push({ level: "medium", title: msg("Date and time taken"), detail: t("Shows exactly when the photo was taken, which can reveal routines or contradict what you say about it.") });

  if (opts.hasThumbnail || segments.ifd1) {
    risks.push({ level: "medium", title: msg("Embedded thumbnail"), detail: t("A small preview image is stored separately. If the photo was cropped or edited, the thumbnail can still show the original.") });
  }
  const device = text("Make", "Model");
  if (device) risks.push({ level: "low", title: msg("Camera or phone model"), detail: t("Identifies the device used: {device}.", { device }) });
  const software = text("Software", "CreatorTool", "HostComputer");
  if (software) risks.push({ level: "low", title: msg("Software"), detail: t("Shows the app or system that wrote the file: {software}.", { software }) });
  if (has("UserComment", "ImageDescription", "Caption-Abstract", "description", "Keywords")) {
    risks.push({ level: "low", title: msg("Captions or comments"), detail: t("Free-text fields may contain names, notes or tags you didn't mean to share.") });
  }
  const order: Record<RiskLevel, number> = { high: 0, medium: 1, low: 2 };
  return risks.sort((a, b) => order[a.level] - order[b.level]);
}
