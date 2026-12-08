// Copied from kissthepdf-web/src/features/tools/everyday/barcode-core.ts by scripts/sync-from-web.mjs (source sha256 6c3f24a784f1).
// Do not edit here: change the web original and re-run the script. Hand-adapted copies start with an "// @mobile-adapted" line.
/**
 * Barcode value validation and GS1 check digits for the barcode generator.
 * jsbarcode draws the bars; this decides what is valid and explains why not.
 */

export type BarcodeFormat = "CODE128" | "EAN13" | "EAN8" | "UPC" | "UPCE" | "CODE39" | "ITF14" | "MSI" | "codabar";

export const FORMATS: { id: BarcodeFormat; label: string; hint: string; sample: string }[] = [
  { id: "CODE128", label: "Code 128", hint: "Any text or numbers (ASCII). Shipping labels, inventory, tickets.", sample: "KTP-2026-0042" },
  { id: "EAN13", label: "EAN-13", hint: "12 digits; the 13th (check digit) is added for you. Retail products worldwide.", sample: "890123456789" },
  { id: "EAN8", label: "EAN-8", hint: "7 digits plus a check digit. Small retail packs.", sample: "9638507" },
  { id: "UPC", label: "UPC-A", hint: "11 digits plus a check digit. Retail products in the US and Canada.", sample: "03600029145" },
  { id: "UPCE", label: "UPC-E", hint: "6 digits (number system 0), or 8 with number system and check digit. Small US packs.", sample: "425261" },
  { id: "CODE39", label: "Code 39", hint: "A–Z, 0–9, space and - . $ / + %. Industrial and government labels.", sample: "PART-0420" },
  { id: "ITF14", label: "ITF-14", hint: "13 digits plus a check digit. Cartons and outer cases (GTIN-14).", sample: "1540014128876" },
  { id: "MSI", label: "MSI Plessey", hint: "Digits only. Shelf labels and warehouses.", sample: "1234567" },
  { id: "codabar", label: "Codabar", hint: "Digits and - $ : / . +, optional A–D start/stop. Libraries, blood banks.", sample: "A40156B" },
];

/** GS1 mod-10 check digit for the digits given (weights 3,1,3… from the right). */
export function gs1CheckDigit(digits: string): number {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    const d = digits.charCodeAt(digits.length - 1 - i) - 48;
    sum += d * (i % 2 === 0 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

/** Expands a UPC-E (8 digits: number system, 6 data, check) to its UPC-A (12 digits). */
export function upceToUpca(upce8: string): string {
  const ns = upce8[0];
  const d = upce8.slice(1, 7);
  const check = upce8[7] ?? "";
  const last = d[5];
  let body: string;
  if ("012".includes(last)) body = `${d[0]}${d[1]}${last}0000${d[2]}${d[3]}${d[4]}`;
  else if (last === "3") body = `${d[0]}${d[1]}${d[2]}00000${d[3]}${d[4]}`;
  else if (last === "4") body = `${d[0]}${d[1]}${d[2]}${d[3]}00000${d[4]}`;
  else body = `${d[0]}${d[1]}${d[2]}${d[3]}${d[4]}0000${last}`;
  return `${ns}${body}${check}`;
}

export type Validation = { ok: true; value: string; note?: string } | { ok: false; error: string };

function digitsCheck(value: string, bodyLen: number, name: string): Validation {
  if (!/^\d+$/.test(value)) return { ok: false, error: `${name} uses digits only.` };
  if (value.length === bodyLen) {
    const cd = gs1CheckDigit(value);
    return { ok: true, value: value + cd, note: `Check digit ${cd} added.` };
  }
  if (value.length === bodyLen + 1) {
    const cd = gs1CheckDigit(value.slice(0, -1));
    if (String(cd) !== value.slice(-1)) return { ok: false, error: `Wrong check digit: the last digit should be ${cd}, not ${value.slice(-1)}.` };
    return { ok: true, value, note: "Check digit is correct." };
  }
  return { ok: false, error: `${name} needs ${bodyLen} digits (or ${bodyLen + 1} with the check digit); you entered ${value.length}.` };
}

/** Validates (and completes) a value for a format. */
export function validateBarcode(format: BarcodeFormat, raw: string): Validation {
  const value = raw.trim();
  if (!value) return { ok: false, error: "Enter a value to encode." };
  switch (format) {
    case "CODE128":
      if (!/^[\x00-\x7F]+$/.test(value)) return { ok: false, error: "Code 128 supports ASCII characters only (no accents or emoji)." };
      if (value.length > 80) return { ok: false, error: "Keep Code 128 under 80 characters so scanners can read it." };
      return { ok: true, value };
    case "EAN13":
      return digitsCheck(value, 12, "EAN-13");
    case "EAN8":
      return digitsCheck(value, 7, "EAN-8");
    case "UPC":
      return digitsCheck(value, 11, "UPC-A");
    case "ITF14":
      return digitsCheck(value, 13, "ITF-14");
    case "UPCE": {
      if (!/^\d+$/.test(value)) return { ok: false, error: "UPC-E uses digits only." };
      if (value.length === 6) {
        const full = upceToUpca(`0${value}`);
        return { ok: true, value, note: `Expands to UPC-A ${full}${gs1CheckDigit(full)} (number system 0).` };
      }
      if (value.length === 7 || value.length === 8) {
        if (value[0] !== "0" && value[0] !== "1") return { ok: false, error: "UPC-E number system must be 0 or 1." };
        const upca = upceToUpca(value.slice(0, 7));
        const cd = gs1CheckDigit(upca);
        if (value.length === 7) return { ok: true, value: value + cd, note: `Check digit ${cd} added.` };
        if (String(cd) !== value[7]) return { ok: false, error: `Wrong check digit: the last digit should be ${cd}.` };
        return { ok: true, value, note: "Check digit is correct." };
      }
      return { ok: false, error: "UPC-E needs 6 digits, or 7–8 including number system and check digit." };
    }
    case "CODE39": {
      const v = value.toUpperCase();
      if (!/^[A-Z0-9 \-.$/+%]+$/.test(v)) return { ok: false, error: "Code 39 allows A–Z, 0–9, space and - . $ / + % only." };
      return { ok: true, value: v, note: v !== value ? "Converted to upper case (Code 39 has no lower case)." : undefined };
    }
    case "MSI":
      if (!/^\d+$/.test(value)) return { ok: false, error: "MSI uses digits only." };
      return { ok: true, value };
    case "codabar": {
      const v = value.toUpperCase();
      if (!/^[A-D]?[0-9\-$:/.+]+[A-D]?$/.test(v)) return { ok: false, error: "Codabar allows digits and - $ : / . +, with optional A–D start and stop letters." };
      const hasStart = /^[A-D]/.test(v);
      const hasStop = /[A-D]$/.test(v);
      if (hasStart !== hasStop) return { ok: false, error: "Use both a start and a stop letter (A–D), or neither." };
      return { ok: true, value: hasStart ? v : `A${v}A`, note: hasStart ? undefined : "Added A start/stop characters." };
    }
  }
}
